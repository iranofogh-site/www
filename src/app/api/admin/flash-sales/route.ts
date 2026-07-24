import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAdminAuth } from "@/lib/admin-auth"

// GET /api/admin/flash-sales — List flash sales
export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const { searchParams } = new URL(request.url)
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1"))
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") ?? "50")))
    const skip = (page - 1) * limit

    const [sales, total] = await Promise.all([
      prisma.flashSale.findMany({
        orderBy: { startDate: "desc" },
        skip,
        take: limit,
        include: {
          items: {
            include: { product: { select: { id: true, name: true, images: true, price: true } } },
          },
        },
      }),
      prisma.flashSale.count(),
    ])

    return NextResponse.json({ sales, total, page, limit, pages: Math.ceil(total / limit) })
  } catch (err) {
    console.error("[Admin FlashSales GET]", err)
    return NextResponse.json({ error: "Internal error" }, { status: 500 })
  }
}

// POST /api/admin/flash-sales — Create flash sale
export async function POST(request: Request) {
  const adminAuth = requireAdminAuth(request, "discounts.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const body = await request.json()
    const { title, startDate, endDate, items } = body

    if (!title || !startDate || !endDate || !items?.length) {
      return NextResponse.json({ error: "عنوان، تاریخ شروع، پایان و محصولات الزامی است" }, { status: 400 })
    }

    const flashSale = await prisma.flashSale.create({
      data: {
        title,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        items: {
          create: items.map((item: any) => ({
            productId: item.productId,
            discountPct: item.discountPct,
            maxQty: item.maxQty ?? 0,
          })),
        },
      },
      include: { items: true },
    })

    return NextResponse.json({ success: true, flashSale }, { status: 201 })
  } catch (err) {
    console.error("[Admin FlashSales POST]", err)
    return NextResponse.json({ error: "Internal error" }, { status: 500 })
  }
}
