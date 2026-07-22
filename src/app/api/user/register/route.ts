import { NextResponse } from "next/server"
import { checkLoginRateLimit } from "@/lib/rate-limit"
import { createUser } from "@/lib/local-users"

export async function POST(request: Request) {
  try {
    const ip =
      request.headers.get("x-forwarded-for") ||
      request.headers.get("x-real-ip") ||
      "unknown"

    const rate = checkLoginRateLimit(ip)
    if (!rate.success) {
      return NextResponse.json(
        { error: `تعداد درخواست‌ها بیش از حد. لطفاً ${rate.retryAfter} ثانیه دیگر تلاش کنید` },
        { status: 429 },
      )
    }

    const body = await request.json()
    const { identifier, password, name } = body

    if (!identifier || !password) {
      return NextResponse.json({ error: "ایمیل/شماره و رمز عبور الزامی است" }, { status: 400 })
    }

    const result = createUser(identifier, password, name || "")
    if (!result.ok || !result.user) {
      return NextResponse.json({ error: result.error || "خطا در ثبت‌نام" }, { status: 400 })
    }

    return NextResponse.json({
      success: true,
      user: {
        id: result.user.id,
        name: result.user.name,
        email: result.user.email,
        phone: result.user.phone,
      },
    })
  } catch {
    return NextResponse.json({ error: "خطا در ارتباط با سرور" }, { status: 500 })
  }
}
