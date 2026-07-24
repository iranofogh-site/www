import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAdminAuth } from "@/lib/admin-auth"

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  const id = decodeURIComponent(params.id)
  try {
    const bundle = await prisma.bundle.findUnique({
      where: { id },
      include: {
        items: { include: { product: { select: { id: true, name: true, price: true, images: true, sku: true } } } },
        categoryRel: { select: { id: true, name: true } },
      },
    })
    if (!bundle) return NextResponse.json({ error: "باندل یافت نشد" }, { status: 404 })
    return NextResponse.json({ bundle })
  } catch {
    return NextResponse.json({ error: "خطا در دریافت باندل" }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const adminAuth = requireAdminAuth(request, "products.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  const id = decodeURIComponent(params.id)
  try {
    const body = await request.json()

    const items = Array.isArray(body.items) ? body.items : undefined
    let totalPrice = 0
    if (items?.length) {
      const productIds = items.map((i: { productId: string }) => i.productId)
      const products = await prisma.product.findMany({ where: { id: { in: productIds } }, select: { id: true, price: true } })
      const priceMap = Object.fromEntries(products.map((p) => [p.id, p.price]))
      for (const item of items) totalPrice += (priceMap[item.productId] ?? 0) * (item.qty ?? 1)
    }

    const bundlePrice = body.discountPct > 0 ? Math.round(totalPrice * (1 - Number(body.discountPct) / 100)) : totalPrice

    const bundle = await prisma.bundle.update({
      where: { id },
      data: {
        title: body.title,
        slug: body.slug,
        description: body.description ?? "",
        discountPct: Number(body.discountPct) || 0,
        totalPrice,
        bundlePrice,
        image: body.image,
        isActive: body.isActive ?? true,
        stock: Number(body.stock) || 0,
        categoryId: body.categoryId || null,
        items: items
          ? {
              deleteMany: {},
              create: items.map((item: { productId: string; qty?: number; sortOrder?: number }) => ({
                productId: item.productId,
                qty: item.qty ?? 1,
                sortOrder: item.sortOrder ?? 0,
              })),
            }
          : undefined,
      },
      include: {
        items: { include: { product: { select: { id: true, name: true, price: true, images: true } } } },
      },
    })
    return NextResponse.json({ success: true, bundle })
  } catch {
    return NextResponse.json({ error: "خطا در ویرایش باندل" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const adminAuth = requireAdminAuth(request, "products.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  const id = decodeURIComponent(params.id)
  try {
    await prisma.bundle.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "خطا در حذف باندل" }, { status: 500 })
  }
}
