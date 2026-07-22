import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerUser } from "@/lib/auth-api"

// GET /api/wallet/points - Get points history
export async function GET() {
  try {
    const user = await getServerUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const history = await prisma.pointsHistory.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 100,
    })

    return NextResponse.json({ history })
  } catch (error) {
    console.error("[Points GET] Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST /api/wallet/points - Admin: add/redeem points
export async function POST(request: Request) {
  try {
    const user = await getServerUser()
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden: Admins only" }, { status: 403 })
    }

    const { targetUserId, points, type, source } = await request.json()
    if (!targetUserId || !points || !type) {
      return NextResponse.json({ error: "targetUserId, points, and type required" }, { status: 400 })
    }

    const result = await prisma.$transaction(async (tx) => {
      const wallet = await tx.wallet.findUnique({ where: { userId: targetUserId } })
      if (!wallet) throw new Error("Wallet not found")

      const updated = await tx.wallet.update({
        where: { id: wallet.id },
        data: { points: Math.max(0, wallet.points + points) },
      })

      const record = await tx.pointsHistory.create({
        data: {
          userId: targetUserId, points, type, source: source || null,
          balanceBefore: wallet.points, balanceAfter: updated.points,
          expiresAt: points > 0
            ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // 1 year expiry
            : null,
        },
      })

      // Check tier upgrade
      const tier = await tx.loyaltyTier.findFirst({
        where: { minPoints: { lte: updated.points } },
        orderBy: { priority: "desc" },
      })
      if (tier && tier.name !== wallet.tier) {
        await tx.wallet.update({ where: { id: wallet.id }, data: { tier: tier.name } })
      }

      return { wallet: updated, record, tier }
    })

    return NextResponse.json(result, { status: 201 })
  } catch (error) {
    console.error("[Points POST] Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
