import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerUser } from "@/lib/auth-api"
import { emit } from "@/lib/event-bus"

export async function POST(request: Request) {
  try {
    const user = await getServerUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { orderId, amount } = await request.json()
    if (!orderId || !amount || amount <= 0)
      return NextResponse.json({ error: "Order ID and valid amount required" }, { status: 400 })

    const wallet = await prisma.wallet.findUnique({ where: { userId: user.id } })
    if (!wallet || wallet.balance < amount)
      return NextResponse.json({ error: "Insufficient balance", balance: wallet?.balance ?? 0, required: amount }, { status: 400 })

    const result = await prisma.$transaction(async (tx) => {
      const updated = await tx.wallet.update({
        where: { id: wallet.id },
        data: { balance: wallet.balance - amount, totalSpent: wallet.totalSpent + amount },
      })
      const txRecord = await tx.walletTransaction.create({
        data: {
          walletId: wallet.id, type: "payment", amount: -amount,
          balanceBefore: wallet.balance, balanceAfter: updated.balance,
          description: `پرداخت سفارش ${orderId}`, referenceId: orderId, status: "completed",
        },
      })
      await tx.order.update({
        where: { orderId },
        data: { paymentStatus: "paid", paymentMethod: "wallet", paidAt: new Date() },
      })
      return { wallet: updated, transaction: txRecord }
    })

    emit("payment:success", { userId: user.id, orderId, amount, method: "wallet" })
    return NextResponse.json({ success: true, message: "پرداخت با کیف پول با موفقیت انجام شد", balance: result.wallet.balance })
  } catch (error) {
    console.error("[Wallet Pay] Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
