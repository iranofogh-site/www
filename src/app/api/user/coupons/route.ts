import { NextResponse } from "next/server"

// کوپن‌های ساده بر اساس شماره تماس (بدون دیتابیس پیچیده)
// در نسخه تولید می‌تواند به جدول coupons متصل شود

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const phone = url.searchParams.get("phone") || ""

    // کوپن‌های نمونه (در آینده از دیتابیس خوانده می‌شود)
    const coupons = [
      { code: "WELCOME10", percent: 10, expiresAt: "۱۴۰۴/۱۲/۲۹", used: false },
      { code: "IRANOF20", percent: 20, expiresAt: "۱۴۰۴/۰۶/۳۱", used: false },
    ]

    return NextResponse.json({ coupons })
  } catch {
    return NextResponse.json({ coupons: [] })
  }
}
