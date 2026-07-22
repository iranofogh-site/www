import { NextResponse } from "next/server"
import { normalizeIranPhone } from "@/lib/bale"
import { verifyOtpCode } from "@/lib/otp-store"
import { setPassword, findOrCreateByPhone } from "@/lib/local-users"

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}))
    const rawPhone = body?.phone || body?.identifier || ""
    const code = String(body?.code || "")
    const password = String(body?.password || "")

    if (password.length < 6) {
      return NextResponse.json({ success: false, error: "رمز عبور باید حداقل ۶ کاراکتر باشد" }, { status: 400 })
    }

    const phone = normalizeIranPhone(String(rawPhone))
    if (!phone) {
      return NextResponse.json({ success: false, message: "شماره تماس نامعتبر است" }, { status: 400 })
    }

    // تایید کد بله
    const result = verifyOtpCode(phone, code)
    if (result !== "ok") {
      const messages: Record<string, string> = {
        invalid: "کد تایید اشتباه است",
        expired: "کد تایید منقضی شده است",
        "too-many": "تلاش‌های ناموفق زیاد بود",
        cooldown: "لطفاً کمی صبر کنید",
      }
      return NextResponse.json(
        { success: false, error: messages[result] || "کد تایید نامعتبر است" },
        { status: 401 },
      )
    }

    // اطمینان از وجود کاربر
    const { user } = findOrCreateByPhone(phone)
    if (!user) {
      return NextResponse.json({ success: false, error: "خطا در ایجاد حساب کاربری" }, { status: 500 })
    }

    const setRes = setPassword(phone, password)
    if (!setRes.ok) {
      return NextResponse.json({ success: false, error: setRes.error || "خطا در تنظیم رمز" }, { status: 400 })
    }

    return NextResponse.json({ success: true, message: "رمز عبور با موفقیت تنظیم شد" })
  } catch {
    return NextResponse.json({ success: false, error: "خطا در تنظیم رمز" }, { status: 500 })
  }
}
