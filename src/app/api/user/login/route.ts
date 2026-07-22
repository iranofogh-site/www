import { NextResponse } from "next/server"
import { sign } from "jsonwebtoken"
import { checkLoginRateLimit } from "@/lib/rate-limit"
import { verifyPassword } from "@/lib/local-users"

const JWT_SECRET = process.env.JWT_SECRET || ""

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
    const { identifier, password } = body

    if (!identifier || !password) {
      return NextResponse.json({ error: "ایمیل/شماره و رمز عبور الزامی است" }, { status: 400 })
    }

    const result = verifyPassword(identifier, password)
    if (!result.ok || !result.user) {
      return NextResponse.json({ error: result.error || "خطا در ورود" }, { status: 401 })
    }

    const token = sign(
      { id: result.user.id, role: result.user.role, email: result.user.email },
      JWT_SECRET,
      { expiresIn: "30d" },
    )

    const response = NextResponse.json({
      success: true,
      user: {
        id: result.user.id,
        name: result.user.name,
        email: result.user.email,
        phone: result.user.phone,
      },
    })

    response.cookies.set("user-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60,
      path: "/",
    })

    return response
  } catch {
    return NextResponse.json({ error: "خطا در ارتباط با سرور" }, { status: 500 })
  }
}
