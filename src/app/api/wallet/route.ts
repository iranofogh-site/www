import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerUser } from "@/lib/auth-api"
import { Events, emit } from "@/lib/event-bus"

// GET /api/wallet - Get wallet balance and transactions
export async function GET() {
  try {
    const user = await getServerUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    let wallet = await prisma.wallet.findUnique({
      where: { userId: user.id },
      include: {
        transactions: {
          orderBy: { createdAt: "desc" },
          take: 50,
        },
      },
    })

    if (!wallet) {
      wallet = await prisma.wallet.create({
        data: { userId: user.id },
        include: { transactions: { take: 0 } },
      })
    }

    const currentTier = await prisma.loyaltyTier.findFirst({
      where: {
        minPoints: { lte: wallet.points },
        OR: [{ maxPoints: { gte: wallet.points } }, { maxPoints: 0 }],
      },
      orderBy: { priority: "desc" },
    })

    const allTiers = await prisma.loyaltyTier.findMany({
      orderBy: { priority: "asc" },
    })

    const currentTierIndex = allTiers.findIndex(
      (t) => t.id === currentTier?.id
    )
    const nextTier =
      currentTierIndex >= 0 && currentTierIndex < allTiers.length - 1
        ? allTiers[currentTierIndex + 1]
        : null

    const pointsProgress = nextTier
      ? Math.min(
          100,
          Math.round(
            ((wallet.points - (currentTier?.minPoints ?? 0)) /
              Math.max(
                1,
                nextTier.minPoints - (currentTier?.minPoints ?? 0)
              )) *
              100
          )
        )
      : 100

    return NextResponse.json({
      wallet: {
        ...wallet,
        transactions: undefined,
      },
      transactions: wallet.transactions,
      tier: currentTier,
      nextTier,
      pointsProgress,
    })
  } catch (error) {
    console.error("[Wallet GET] Error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// POST /api/wallet - Deposit / Withdraw
export async function POST(request: Request) {
  try {
    const user = await getServerUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { action, amount, description, referenceId } = body

    if (!action || !amount || amount <= 0) {
      return NextResponse.json(
        { error: "Invalid request: action and positive amount required" },
        { status: 400 }
      )
    }

    if (!["deposit", "withdrawal", "admin_adjust"].includes(action)) {
      return NextResponse.json(
        {
          error:
            "Invalid action. Use: deposit, withdrawal, admin_adjust",
        },
        { status: 400 }
      )
    }

    const wallet = await prisma.wallet.findUnique({
      where: { userId: user.id },
    })

    if (!wallet) {
      return NextResponse.json(
        { error: "Wallet not found" },
        { status: 404 }
      )
    }

    const isDebit = action === "withdrawal"
    const actualAmount = isDebit ? -amount : amount

    if (isDebit && wallet.balance < amount) {
      return NextResponse.json(
        { error: "Insufficient balance", balance: wallet.balance },
        { status: 400 }
      )
    }

    const transaction = await prisma.$transaction(async (tx) => {
      const updated = await tx.wallet.update({
        where: { id: wallet.id },
        data: {
          balance: wallet.balance + actualAmount,
          totalDeposited:
            isDebit || action === "admin_adjust"
              ? undefined
              : wallet.totalDeposited + amount,
          totalSpent:
            isDebit ? wallet.totalSpent + amount : undefined,
        },
      })

      const txRecord = await tx.walletTransaction.create({
        data: {
          walletId: wallet.id,
          type:
            action === "admin_adjust"
              ? "deposit"
              : action,
          amount: actualAmount,
          balanceBefore: wallet.balance,
          balanceAfter: updated.balance,
          description:
            description ||
            `${isDebit ? "برداشت" : "واریز"} ${amount.toLocaleString()} تومان`,
          referenceId: referenceId || null,
          status: "completed",
        },
      })

      return { wallet: updated, transaction: txRecord }
    })

    emit(Events.WALLET_TRANSACTION || "wallet:transaction", {
      userId: user.id,
      type: action,
      amount,
      balance: transaction.wallet.balance,
    })

    return NextResponse.json(transaction, { status: 201 })
  } catch (error) {
    console.error("[Wallet POST] Error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
