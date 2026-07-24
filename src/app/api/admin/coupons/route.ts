import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAdminAuth } from "@/lib/admin-auth"

// GET /api/admin/coupons — List all coupons
export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const { searchParams } = new URL(request.url)
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1"))
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") ?? "50")))
    const skip = (page - 1) * limit
    const search = searchParams.get("search") ?? ""
    const status = searchParams.get("status") ?? ""

    const where: Record<string, unknown> & { code?: { contains: string }; isActive?: boolean } = {}
    if (search) where.code = { contains: search }
    if (status === "active") where.isActive = true
    if (status === "inactive") where.isActive = false

    const [coupons, total] = await Promise.all([
      prisma.coupon.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        include: { _count: { select: { orders: true } } },
      }),
      prisma.coupon.count({ where }),
    ])

    return NextResponse.json({ coupons, total, page, limit, pages: Math.ceil(total / limit) })
  } catch (err) {
    console.error("[Admin Coupons GET]", err)
    return NextResponse.json({ error: "Internal error" }, { status: 500 })
  }
}

// POST /api/admin/coupons — Create coupon
export async function POST(request: Request) {
  const adminAuth = requireAdminAuth(request, "discounts.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const body = await request.json()
    const { code, type, value, minAmount, maxUses, perUser, startDate, endDate, isActive } = body

    if (!code || value == null) {
      return NextResponse.json({ error: "کد تخفیف و مقدار الزامی است" }, { status: 400 })
    }

    const codeUpper = code.toUpperCase()
    const existing = await prisma.coupon.findUnique({ where: { code: codeUpper } })
    if (existing) {
      return NextResponse.json({ error: "این کد تخفیف قبلاً ثبت شده است" }, { status: 409 })
    }

    const coupon = await prisma.coupon.create({
      data: {
        code: codeUpper,
        type: type ?? "percentage",
        value,
        minAmount: minAmount ?? 0,
        maxUses: maxUses ?? 0,
        perUser: perUser ?? 1,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        isActive: isActive ?? true,
      },
    })

    return NextResponse.json({ success: true, coupon }, { status: 201 })
  } catch (err) {
    console.error("[Admin Coupons POST]", err)
    return NextResponse.json({ error: "Internal error" }, { status: 500 })
  }
}
