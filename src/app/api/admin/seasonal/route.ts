import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerUser } from "@/lib/auth-api"
import { requireAdminAuth } from "@/lib/admin-auth"

export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  const user = await getServerUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const items = await prisma.seasonalProduct.findMany({ orderBy: { createdAt: "desc" } })
  return NextResponse.json({ items })
}

export async function POST(req: Request) {
  const adminAuth = requireAdminAuth(req, "content.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  const user = await getServerUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { productId, season, year } = await req.json()
  if (!productId || !season || !year) return NextResponse.json({ error: "Missing fields" }, { status: 400 })

  const item = await prisma.seasonalProduct.create({
    data: { productId, season, year },
  })
  return NextResponse.json({ item })
}

export async function DELETE(req: Request) {
  const adminAuth = requireAdminAuth(req, "content.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  const user = await getServerUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const id = searchParams.get("id")
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 })

  await prisma.seasonalProduct.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
