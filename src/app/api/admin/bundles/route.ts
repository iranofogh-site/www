import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAdminAuth } from "@/lib/admin-auth"

// GET /api/admin/bundles — List all bundles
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

    const where: Record<string, unknown> = {}
    if (search) where.title = { contains: search }
    if (status === "active") where.isActive = true
    if (status === "inactive") where.isActive = false

    const [bundles, total] = await Promise.all([
      prisma.bundle.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        include: {
          items: {
            include: { product: { select: { id: true, name: true, price: true, images: true, sku: true } } },
          },
          categoryRel: { select: { id: true, name: true } },
          _count: { select: { items: true } },
        },
      }),
      prisma.bundle.count({ where }),
    ])

    return NextResponse.json({ bundles, total, page, limit, pages: Math.ceil(total / limit) })
  } catch (err) {
    console.error("[Admin Bundles GET]", err)
    return NextResponse.json({ error: "Internal error" }, { status: 500 })
  }
}

// POST /api/admin/bundles — Create a bundle
export async function POST(request: Request) {
  const adminAuth = requireAdminAuth(request, "products.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const body = await request.json()
    const { title, slug, description, discountPct, image, isActive, stock, categoryId, items } = body

    if (!title || !slug) {
      return NextResponse.json({ error: "عنوان و اسلاگ الزامی است" }, { status: 400 })
    }

    const existing = await prisma.bundle.findUnique({ where: { slug } })
    if (existing) {
      return NextResponse.json({ error: "این اسلاگ قبلاً ثبت شده است" }, { status: 409 })
    }

    // Calculate total price from items
    let totalPrice = 0
    if (items && items.length > 0) {
      const productIds = items.map((i: { productId: string }) => i.productId)
      const products = await prisma.product.findMany({
        where: { id: { in: productIds } },
        select: { id: true, price: true },
      })
      const priceMap = Object.fromEntries(products.map((p) => [p.id, p.price]))
      for (const item of items) {
        totalPrice += (priceMap[item.productId] ?? 0) * (item.qty ?? 1)
      }
    }

    const bundlePrice = discountPct > 0 ? Math.round(totalPrice * (1 - discountPct / 100)) : totalPrice

    const bundle = await prisma.bundle.create({
      data: {
        title,
        slug,
        description: description ?? "",
        discountPct: discountPct ?? 0,
        totalPrice,
        bundlePrice,
        image,
        isActive: isActive ?? true,
        stock: stock ?? 0,
        categoryId: categoryId || null,
        items: items
          ? {
              create: items.map((item: { productId: string; qty?: number; sortOrder?: number }) => ({
                productId: item.productId,
                qty: item.qty ?? 1,
                sortOrder: item.sortOrder ?? 0,
              })),
            }
          : undefined,
      },
      include: {
        items: {
          include: { product: { select: { id: true, name: true, price: true, images: true } } },
        },
      },
    })

    return NextResponse.json({ success: true, bundle }, { status: 201 })
  } catch (err) {
    console.error("[Admin Bundles POST]", err)
    return NextResponse.json({ error: "Internal error" }, { status: 500 })
  }
}
