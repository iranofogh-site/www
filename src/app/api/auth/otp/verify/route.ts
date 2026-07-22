import { NextResponse } from "next/server"
import { sign } from "jsonwebtoken"
import { normalizeIranPhone } from "@/lib/bale"
import { verifyOtpCode } from "@/lib/otp-store"
import { findOrCreateByPhone } from "@/lib/local-users"

const JWT_SECRET = process.env.JWT_SECRET || ""

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}))
    const rawPhone = body?.identifier || body?.phone || ""
    const code = String(body?.code || "")

    const phone = normalizeIranPhone(String(rawPhone))
    if (!phone) {
      return NextResponse.json({ success: false, message: "شماره تماس نامعتبر است" }, { status: 400 })
    }

    const result = verifyOtpCode(phone, code)
    if (result !== "ok") {
      const messages: Record<string, string> = {
        invalid: "کد تایید اشتباه است",
        expired: "کد تایید منقضی شده است",
        "too-many": "تلاش‌های ناموفق زیاد بود. دوباره درخواست کد دهید",
        cooldown: "لطفاً کمی صبر کنید",
      }
      return NextResponse.json(
        { success: false, message: messages[result] || "کد تایید نامعتبر است" },
        { status: 401 },
      )
    }

    const { user } = findOrCreateByPhone(phone)
    if (!user) {
      return NextResponse.json({ success: false, message: "خطا در ایجاد حساب کاربری" }, { status: 500 })
    }

    const token = sign(
      { id: user.id, role: user.role, email: user.email },
      JWT_SECRET,
      { expiresIn: "30d" },
    )

    const response = NextResponse.json({
      success: true,
      user: { id: user.id, name: user.name, email: user.email, phone: user.phone },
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
    return NextResponse.json({ success: false, message: "خطا در تایید کد" }, { status: 500 })
  }
}
