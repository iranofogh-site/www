// ─── Wallet Utility Library ──────────────────────────────────────
import { prisma } from "@/lib/prisma"
import { emit } from "@/lib/event-bus"

export interface PointsEarnResult {
  points: number
  tier: string | null
  total: number
}

// Earn points for a purchase
export async function earnPurchasePoints(
  userId: string,
  orderId: string,
  amount: number
): Promise<PointsEarnResult> {
  const wallet = await prisma.wallet.findUnique({ where: { userId } })
  if (!wallet) return { points: 0, tier: null, total: 0 }

  const tier = await prisma.loyaltyTier.findFirst({
    where: { name: wallet.tier },
  })

  // Points = 1% of purchase amount * tier multiplier
  const cashbackRate = tier?.cashbackRate ?? 10 // default 1%
  const pointsEarned = Math.floor(amount * (cashbackRate / 1000))

  if (pointsEarned <= 0) return { points: 0, tier: wallet.tier, total: wallet.points }

  const updated = await prisma.$transaction(async (tx) => {
    const w = await tx.wallet.update({
      where: { id: wallet.id },
      data: { points: wallet.points + pointsEarned },
    })

    await tx.pointsHistory.create({
      data: {
        userId,
        points: pointsEarned,
        type: "purchase",
        source: `order:${orderId}`,
        balanceBefore: wallet.points,
        balanceAfter: w.points,
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      },
    })

    // Check tier upgrade
    const newTier = await tx.loyaltyTier.findFirst({
      where: { minPoints: { lte: w.points } },
      orderBy: { priority: "desc" },
    })

    if (newTier && newTier.name !== w.tier) {
      await tx.wallet.update({ where: { id: wallet.id }, data: { tier: newTier.name } })
    }

    return { points: w.points, tier: newTier?.name ?? w.tier }
  })

  emit("points:earned", { userId, points: pointsEarned, source: orderId })
  return { points: pointsEarned, tier: updated.tier, total: updated.points }
}

// Redeem points for discount
export async function redeemPoints(
  userId: string,
  pointsToRedeem: number
): Promise<{ discount: number; remainingPoints: number } | null> {
  const wallet = await prisma.wallet.findUnique({ where: { userId } })
  if (!wallet || wallet.points < pointsToRedeem) return null

  // 100 points = 10,000 Toman discount
  const discount = Math.floor(pointsToRedeem * 100)

  const updated = await prisma.$transaction(async (tx) => {
    const w = await tx.wallet.update({
      where: { id: wallet.id },
      data: { points: wallet.points - pointsToRedeem },
    })

    await tx.pointsHistory.create({
      data: {
        userId,
        points: -pointsToRedeem,
        type: "redeem",
        source: `discount:${discount.toLocaleString()} تومان`,
        balanceBefore: wallet.points,
        balanceAfter: w.points,
      },
    })

    return w
  })

  return { discount, remainingPoints: updated.points }
}

// Award signup bonus points
export async function awardSignupPoints(userId: string): Promise<void> {
  const signupPoints = 1000 // 1000 points welcome bonus
  const wallet = await prisma.wallet.upsert({
    where: { userId },
    create: { userId, points: signupPoints },
    update: { points: { increment: signupPoints } },
  })

  await prisma.pointsHistory.create({
    data: {
      userId,
      points: signupPoints,
      type: "signup",
      source: "ثبت‌نام در سایت",
      balanceBefore: wallet.points - signupPoints,
      balanceAfter: wallet.points,
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    },
  })
}

// Award review points
export async function awardReviewPoints(userId: string, productName: string): Promise<void> {
  const reviewPoints = 200
  const wallet = await prisma.wallet.findUnique({ where: { userId } })
  if (!wallet) return

  await prisma.$transaction(async (tx) => {
    const w = await tx.wallet.update({
      where: { id: wallet.id },
      data: { points: wallet.points + reviewPoints },
    })

    await tx.pointsHistory.create({
      data: {
        userId,
        points: reviewPoints,
        type: "review",
        source: productName,
        balanceBefore: wallet.points,
        balanceAfter: w.points,
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      },
    })
  })
}

// Get user's discount percentage based on tier
export async function getTierDiscount(userId: string): Promise<number> {
  const wallet = await prisma.wallet.findUnique({ where: { userId } })
  if (!wallet) return 0

  const tier = await prisma.loyaltyTier.findFirst({
    where: { name: wallet.tier },
  })

  return tier?.discountPct ?? 0
}
