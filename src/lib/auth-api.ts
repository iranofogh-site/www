import { cookies } from "next/headers"
import { verify } from "jsonwebtoken"
import { prisma } from "@/lib/prisma"

const JWT_SECRET = process.env.JWT_SECRET || ""

export interface AuthUser {
  id: string
  role: string
  email: string
}

export function getUserFromRequest(request: Request): AuthUser | null {
  try {
    const cookie = request.headers.get("cookie") || ""
    const match = cookie.match(/user-token=([^;]+)/)
    if (!match) return null
    const token = decodeURIComponent(match[1])
    return verify(token, JWT_SECRET) as AuthUser
  } catch {
    return null
  }
}

export function requireUser(request: Request): AuthUser {
  const user = getUserFromRequest(request)
  if (!user) {
    throw new Error("Unauthorized")
  }
  return user
}

export function requireAdmin(request: Request): AuthUser {
  const user = requireUser(request)
  if (user.role !== "admin" && user.role !== "super_admin") {
    throw new Error("Forbidden: Admin access required")
  }
  return user
}

export async function getServerUser(): Promise<Awaited<ReturnType<typeof prisma.user.findUnique>> | null> {
  try {
    const store = await cookies()
    const token = store.get("user-token")?.value
    if (!token) return null
    const payload = verify(token, JWT_SECRET) as { id?: string }
    if (!payload?.id) return null
    const user = await prisma.user.findUnique({ where: { id: payload.id } })
    return user
  } catch {
    return null
  }
}

export async function getCurrentUserId(): Promise<string | null> {
  try {
    const res = await fetch("/api/user/me", { cache: "no-store" })
    if (!res.ok) return null
    const data = await res.json()
    return data.user?.id ?? null
  } catch {
    return null
  }
}
