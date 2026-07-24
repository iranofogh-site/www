import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerUser } from "@/lib/auth-api"
import { requireAdminAuth } from "@/lib/admin-auth"

// GET /api/admin/loyalty - Get all tiers and stats
export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const user = await getServerUser()
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const tiers = await prisma.loyaltyTier.findMany({ orderBy: { priority: "asc" } })
    const memberCounts = await Promise.all(
      tiers.map(async (tier) => ({
        tier: tier.name,
        count: await prisma.wallet.count({ where: { tier: tier.name } }),
      }))
    )

    const stats = await prisma.wallet.aggregate({
      _sum: { points: true, balance: true },
      _avg: { points: true, balance: true },
    })

    return NextResponse.json({ tiers, memberCounts, stats })
  } catch (error) {
    console.error("[Admin Loyalty GET] Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST /api/admin/loyalty - Create/update tier
export async function POST(request: Request) {
  const adminAuth = requireAdminAuth(request, "settings.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const user = await getServerUser()
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const { id, name, displayName, minPoints, maxPoints, discountPct, cashbackRate, freeShipping, icon, color } = await request.json()
    if (!name || !displayName) {
      return NextResponse.json({ error: "name and displayName required" }, { status: 400 })
    }

    const tier = id
      ? await prisma.loyaltyTier.update({
          where: { id },
          data: { name, displayName, minPoints, maxPoints, discountPct, cashbackRate, freeShipping, icon, color },
        })
      : await prisma.loyaltyTier.create({
          data: { name, displayName, minPoints: minPoints ?? 0, maxPoints: maxPoints ?? 0, discountPct: discountPct ?? 0, cashbackRate: cashbackRate ?? 0, freeShipping: freeShipping ?? false, icon, color, priority: 0 },
        })

    return NextResponse.json({ tier }, { status: id ? 200 : 201 })
  } catch (error) {
    console.error("[Admin Loyalty POST] Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
