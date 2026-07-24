import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerUser } from "@/lib/auth-api"
import { requireAdminAuth } from "@/lib/admin-auth"

export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  const user = await getServerUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const campaigns = await prisma.retentionCampaign.findMany({ orderBy: { createdAt: "desc" } })
  return NextResponse.json({ campaigns })
}

export async function POST(req: Request) {
  const adminAuth = requireAdminAuth(req, "settings.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  const user = await getServerUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { name, type, triggerDays, discountPct } = await req.json()
  if (!name) return NextResponse.json({ error: "Missing name" }, { status: 400 })

  const campaign = await prisma.retentionCampaign.create({
    data: { name, type: type || "winback", triggerDays: Number(triggerDays) || 30, discountPct: Number(discountPct) || 10 },
  })
  return NextResponse.json({ campaign })
}

export async function PUT(req: Request) {
  const adminAuth = requireAdminAuth(req, "settings.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  const user = await getServerUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id, name, type, triggerDays, discountPct } = await req.json()
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 })

  const campaign = await prisma.retentionCampaign.update({
    where: { id },
    data: { ...(name && { name }), ...(type && { type }), ...(triggerDays && { triggerDays: Number(triggerDays) }), ...(discountPct && { discountPct: Number(discountPct) }) },
  })
  return NextResponse.json({ campaign })
}

export async function DELETE(req: Request) {
  const adminAuth = requireAdminAuth(req, "settings.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  const user = await getServerUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const id = searchParams.get("id")
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 })

  await prisma.retentionCampaign.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
