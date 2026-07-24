import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerUser } from "@/lib/auth-api"
import { requireAdminAuth } from "@/lib/admin-auth"

export async function GET(req: Request) {
  const adminAuth = requireAdminAuth(req)
  if (adminAuth instanceof NextResponse) return adminAuth

  const user = await getServerUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const userId = searchParams.get("userId")
  const limit = Math.min(Number(searchParams.get("limit") || "100"), 500)

  const where = userId ? { userId } : {}
  const logs = await prisma.loginHistory.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: limit,
  })
  return NextResponse.json({ logs })
}
