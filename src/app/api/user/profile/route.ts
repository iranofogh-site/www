import { NextResponse } from "next/server"
import { verify } from "jsonwebtoken"
import { findById, updateUser } from "@/lib/local-users"

const JWT_SECRET = process.env.JWT_SECRET || ""

export async function PATCH(request: Request) {
  try {
    const cookie = request.headers.get("cookie") || ""
    const match = cookie.match(/user-token=([^;]+)/)
    if (!match) {
      return NextResponse.json({ success: false, error: "احراز هویت نشده" }, { status: 401 })
    }

    const token = decodeURIComponent(match[1])
    const decoded = verify(token, JWT_SECRET) as { id?: string }
    if (!decoded.id) {
      return NextResponse.json({ success: false, error: "توکن نامعتبر" }, { status: 401 })
    }

    const user = findById(decoded.id)
    if (!user) {
      return NextResponse.json({ success: false, error: "کاربر یافت نشد" }, { status: 404 })
    }

    const body = await request.json().catch(() => ({}))
    const allowed: Record<string, unknown> = {}
    const fields = ["name", "email", "avatar", "phone"]
    for (const f of fields) {
      if (body[f] !== undefined) allowed[f] = body[f]
    }

    const updated = updateUser(decoded.id, allowed)
    if (!updated) {
      return NextResponse.json({ success: false, error: "خطا در بروزرسانی" }, { status: 500 })
    }

    const u = updated as unknown as Record<string, unknown>
    return NextResponse.json({
      success: true,
      user: {
        id: updated.id,
        name: updated.name,
        email: updated.email,
        phone: updated.phone,
        avatar: u.avatar || "",
        hasPassword: !!updated.passwordHash,
        points: u.points || 0,
        referralCode: u.referralCode || "",
      },
    })
  } catch {
    return NextResponse.json({ success: false, error: "خطا در بروزرسانی پروفایل" }, { status: 500 })
  }
}
