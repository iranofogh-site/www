import { NextResponse } from "next/server"
import { sign } from "jsonwebtoken"
import { checkLoginRateLimit } from "@/lib/rate-limit"

const JWT_SECRET = process.env.JWT_SECRET || ""
const JWT_EXPIRES_IN = "24h"

const adminUser = {
  id: "1",
  username: process.env.ADMIN_USERNAME || "admin",
  role: "admin",
  name: "مدیر سیستم",
}

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for") ||
               request.headers.get("x-real-ip") ||
               "unknown"

    const rateLimit = checkLoginRateLimit(ip)
    if (!rateLimit.success) {
      return NextResponse.json(
        { error: `تعداد درخواست‌ها بیش از حد. لطفاً ${rateLimit.retryAfter} ثانیه دیگر تلاش کنید` },
        { status: 429 }
      )
    }

    const body = await request.json()
    const { username, password } = body

    if (!username || !password) {
      return NextResponse.json(
        { error: "نام کاربری و رمز عبور الزامی است" },
        { status: 400 },
      )
    }

    const validUsername = process.env.ADMIN_USERNAME && username === process.env.ADMIN_USERNAME
    const validPassword = process.env.ADMIN_PASSWORD && password === process.env.ADMIN_PASSWORD

    if (!validUsername || !validPassword) {
      return NextResponse.json(
        { error: "نام کاربری یا رمز عبور نامعتبر است" },
        { status: 401 },
      )
    }

    const token = sign(
      { id: adminUser.id, role: adminUser.role, username: adminUser.username },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    )

    const response = NextResponse.json({
      success: true,
      token,
      user: {
        id: adminUser.id,
        username: adminUser.username,
        role: adminUser.role,
        name: adminUser.name,
      },
    })


    response.cookies.set("admin-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 24 * 60 * 60,
      path: "/",
    })

    return response
  } catch (error) {
    console.error("[admin/login POST]", error)
    return NextResponse.json(
      { error: "خطا در ورود" },
      { status: 500 },
    )
  }
}
