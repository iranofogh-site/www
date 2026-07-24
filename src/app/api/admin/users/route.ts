import { NextResponse } from "next/server"
import { listUsers, setBanned } from "@/lib/local-users"
import { requireAdminAuth } from "@/lib/admin-auth"

export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const list = listUsers().map((u) => ({
      id: u.id,
      name: u.name,
      family: "",
      phone: u.phone,
      email: u.email,
      addresses: u.banned
        ? [{ label: "_ban_status", isBanned: true, isDefault: false }]
        : [],
      notificationPrefs: {},
      savedSearches: [],
      createdAt: u.createdAt,
      updatedAt: u.updatedAt,
    }))
    return NextResponse.json({ users: list })
  } catch {
    return NextResponse.json({ users: [] })
  }
}

export async function POST(request: Request) {
  const adminAuth = requireAdminAuth(request, "users.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const body = await request.json()
    const { id, action, banned } = body

    if (!id || !action) {
      return NextResponse.json({ error: "شناسه کاربر و عملیات الزامی است" }, { status: 400 })
    }

    if (action === "ban") {
      const ok = setBanned(id, !!banned)
      if (!ok) {
        return NextResponse.json({ error: "کاربر یافت نشد" }, { status: 404 })
      }
      return NextResponse.json({ success: true, banned: !!banned })
    }

    return NextResponse.json({ error: "عملیات نامعتبر" }, { status: 400 })
  } catch {
    return NextResponse.json({ error: "خطا در به‌روزرسانی کاربر" }, { status: 500 })
  }
}
