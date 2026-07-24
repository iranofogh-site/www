import { NextResponse } from "next/server"
import { verify } from "jsonwebtoken"
import { ROLE_PERMISSIONS, hasPermission, type Permission, type Role } from "@/lib/rbac"

export type AdminAuthContext = {
  id?: string
  username?: string
  role: Role
  permissions: Permission[]
}

type AdminTokenPayload = {
  id?: string
  username?: string
  role?: string
  permissions?: unknown
}

const ADMIN_TOKEN_COOKIE = "admin-token"
const VALID_ROLES: Role[] = ["super_admin", "admin", "manager", "support"]

function getCookieValue(request: Request, name: string): string | null {
  const cookieHeader = request.headers.get("cookie")
  if (!cookieHeader) return null

  const cookies = cookieHeader.split(";").map((cookie) => cookie.trim())
  const cookie = cookies.find((item) => item.startsWith(`${name}=`))
  if (!cookie) return null

  return decodeURIComponent(cookie.slice(name.length + 1))
}

function isRole(role: string | undefined): role is Role {
  return Boolean(role && VALID_ROLES.includes(role as Role))
}

export function requireAdminAuth(
  request: Request,
  permission?: Permission,
): AdminAuthContext | NextResponse {
  const jwtSecret = process.env.JWT_SECRET
  if (!jwtSecret) {
    return NextResponse.json({ error: "تنظیمات احراز هویت مدیر تکمیل نشده است" }, { status: 500 })
  }

  const token = getCookieValue(request, ADMIN_TOKEN_COOKIE)
  if (!token) {
    return NextResponse.json({ error: "احراز هویت مدیر الزامی است" }, { status: 401 })
  }

  try {
    const payload = verify(token, jwtSecret) as AdminTokenPayload
    if (!isRole(payload.role)) {
      return NextResponse.json({ error: "دسترسی مدیر نامعتبر است" }, { status: 403 })
    }

    if (permission && !hasPermission(payload.role, permission)) {
      return NextResponse.json({ error: "مجوز کافی برای این عملیات وجود ندارد" }, { status: 403 })
    }

    return {
      id: payload.id,
      username: payload.username,
      role: payload.role,
      permissions: ROLE_PERMISSIONS[payload.role],
    }
  } catch {
    return NextResponse.json({ error: "نشست مدیر نامعتبر یا منقضی شده است" }, { status: 401 })
  }
}
