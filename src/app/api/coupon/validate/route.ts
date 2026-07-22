import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// POST /api/coupon/validate — Validate & compute discount
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { code, subtotal } = body

    if (!code) {
      return NextResponse.json({ error: "کد تخفیف را وارد کنید" }, { status: 400 })
    }

    const coupon = await prisma.coupon.findUnique({
      where: { code: code.toUpperCase() },
    })

    if (!coupon) {
      return NextResponse.json({ valid: false, error: "کد تخفیف معتبر نیست" })
    }

    if (!coupon.isActive) {
      return NextResponse.json({ valid: false, error: "این کد تخفیف غیرفعال است" })
    }

    if (coupon.maxUses > 0 && coupon.usedCount >= coupon.maxUses) {
      return NextResponse.json({ valid: false, error: "این کد تخفیف به حداکثر تعداد استفاده رسیده است" })
    }

    const now = new Date()
    if (coupon.startDate && new Date(coupon.startDate) > now) {
      return NextResponse.json({ valid: false, error: "این کد تخفیف هنوز فعال نشده است" })
    }

    if (coupon.endDate && new Date(coupon.endDate) < now) {
      return NextResponse.json({ valid: false, error: "این کد تخفیف منقضی شده است" })
    }

    const amount = subtotal ?? 0
    if (amount < coupon.minAmount) {
      return NextResponse.json({
        valid: false,
        error: `حداقل مبلغ سفارش ${coupon.minAmount.toLocaleString()} تومان است`,
      })
    }

    let discount = 0
    if (coupon.type === "percentage") {
      discount = Math.floor(amount * (coupon.value / 100))
    } else {
      discount = coupon.value
    }
    discount = Math.min(discount, amount)

    return NextResponse.json({
      valid: true,
      coupon: { code: coupon.code, type: coupon.type, value: coupon.value, discount },
    })
  } catch (err) {
    console.error("[Coupon Validate]", err)
    return NextResponse.json({ valid: false, error: "خطا در بررسی کد تخفیف" })
  }
}
