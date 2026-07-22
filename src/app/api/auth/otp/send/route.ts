import { NextResponse } from "next/server"
import { normalizeIranPhone, sendBaleOtp } from "@/lib/bale"
import {
  canSend,
  createOtp,
  markSent,
} from "@/lib/otp-store"

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}))
    const rawPhone = body?.identifier || body?.phone || ""

    const phone = normalizeIranPhone(String(rawPhone))
    if (!phone) {
      return NextResponse.json({ success: false, message: "شماره تماس نامعتبر است" }, { status: 400 })
    }

    if (!canSend(phone)) {
      return NextResponse.json(
        { success: false, message: "لطفاً کمی صبر کنید و سپس دوباره تلاش کنید" },
        { status: 429 },
      )
    }

    const code = createOtp(phone)
    markSent(phone)

    const result = await sendBaleOtp({ phoneNumber: phone, otp: code })
    if (!result.ok) {
      return NextResponse.json(
        { success: false, message: result.error || "ارسال پیام با خطا مواجه شد" },
        { status: 502 },
      )
    }

    // Dev mode: return the code so it can be tested without a real Bale message.
    if (process.env.NODE_ENV !== "production") {
      return NextResponse.json({ success: true, message: "کد تایید ارسال شد", devCode: code })
    }

    return NextResponse.json({ success: true, message: "کد تایید ارسال شد" })
  } catch {
    return NextResponse.json({ success: false, message: "خطا در ارسال کد تایید" }, { status: 500 })
  }
}
