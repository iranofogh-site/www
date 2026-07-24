import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAdminAuth } from "@/lib/admin-auth"

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  const id = decodeURIComponent(params.id)
  try {
    const sale = await prisma.flashSale.findUnique({
      where: { id },
      include: { items: { include: { product: { select: { id: true, name: true, images: true, price: true } } } } },
    })
    if (!sale) return NextResponse.json({ error: "فروش شگفت‌انگیز یافت نشد" }, { status: 404 })
    return NextResponse.json({ flashSale: sale })
  } catch {
    return NextResponse.json({ error: "خطا در دریافت فروش" }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const adminAuth = requireAdminAuth(request, "discounts.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  const id = decodeURIComponent(params.id)
  try {
    const body = await request.json()
    const sale = await prisma.flashSale.update({
      where: { id },
      data: {
        title: body.title,
        startDate: body.startDate ? new Date(body.startDate) : undefined,
        endDate: body.endDate ? new Date(body.endDate) : undefined,
        items: body.items
          ? {
              deleteMany: {},
              create: body.items.map((item: any) => ({
                productId: item.productId,
                discountPct: item.discountPct,
                maxQty: item.maxQty ?? 0,
              })),
            }
          : undefined,
      },
      include: { items: true },
    })
    return NextResponse.json({ flashSale: sale })
  } catch {
    return NextResponse.json({ error: "خطا در ویرایش فروش" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const adminAuth = requireAdminAuth(request, "discounts.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  const id = decodeURIComponent(params.id)
  try {
    await prisma.flashSale.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "خطا در حذف فروش" }, { status: 500 })
  }
}
