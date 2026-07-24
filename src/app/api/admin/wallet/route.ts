import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerUser } from "@/lib/auth-api"
import { requireAdminAuth } from "@/lib/admin-auth"

// GET /api/admin/wallet - List all wallets (admin)
export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const user = await getServerUser()
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const wallets = await prisma.wallet.findMany({
      include: {
        user: { select: { id: true, name: true, family: true, email: true, phone: true, role: true } },
      },
      orderBy: { balance: "desc" },
      take: 100,
    })

    return NextResponse.json({ wallets })
  } catch (error) {
    console.error("[Admin Wallet GET] Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST /api/admin/wallet - Admin adjust wallet balance
export async function POST(request: Request) {
  const adminAuth = requireAdminAuth(request, "users.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const user = await getServerUser()
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const { userId, amount, description } = await request.json()
    if (!userId || !amount) {
      return NextResponse.json({ error: "userId and amount required" }, { status: 400 })
    }

    const wallet = await prisma.wallet.upsert({
      where: { userId },
      create: { userId, balance: amount > 0 ? amount : 0 },
      update: { balance: { increment: amount } },
    })

    await prisma.walletTransaction.create({
      data: {
        walletId: wallet.id,
        type: amount > 0 ? "deposit" : "withdrawal",
        amount,
        balanceBefore: wallet.balance - amount,
        balanceAfter: wallet.balance,
        description: description || `تسویه حساب ادمین: ${amount.toLocaleString()} تومان`,
        status: "completed",
      },
    })

    return NextResponse.json({ wallet, message: "Wallet updated successfully" })
  } catch (error) {
    console.error("[Admin Wallet POST] Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
