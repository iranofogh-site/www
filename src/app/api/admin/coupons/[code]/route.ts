import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAdminAuth } from "@/lib/admin-auth"

export async function GET(request: Request, { params }: { params: { code: string } }) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  const code = decodeURIComponent(params.code).toUpperCase()
  const coupon = await prisma.coupon.findUnique({ where: { code } })
  if (!coupon) return NextResponse.json({ error: "کد تخفیف یافت نشد" }, { status: 404 })
  return NextResponse.json({ coupon })
}

export async function PUT(request: Request, { params }: { params: { code: string } }) {
  const adminAuth = requireAdminAuth(request, "discounts.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  const code = decodeURIComponent(params.code).toUpperCase()
  try {
    const body = await request.json()
    const coupon = await prisma.coupon.update({
      where: { code },
      data: {
        type: body.type ?? undefined,
        value: body.value == null ? undefined : Number(body.value),
        minAmount: body.minAmount == null ? undefined : Number(body.minAmount),
        maxUses: body.maxUses == null ? undefined : Number(body.maxUses),
        perUser: body.perUser == null ? undefined : Number(body.perUser),
        startDate: body.startDate ? new Date(body.startDate) : undefined,
        endDate: body.endDate ? new Date(body.endDate) : undefined,
        isActive: body.isActive ?? undefined,
      },
    })
    return NextResponse.json({ coupon })
  } catch {
    return NextResponse.json({ error: "خطا در ویرایش کد تخفیف" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: { code: string } }) {
  const adminAuth = requireAdminAuth(request, "discounts.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  const code = decodeURIComponent(params.code).toUpperCase()
  try {
    await prisma.coupon.delete({ where: { code } })
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "خطا در حذف کد تخفیف" }, { status: 500 })
  }
}
