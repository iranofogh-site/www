import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerUser } from "@/lib/auth-api"

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getServerUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    const { id } = await params
    const { isActive, name } = await request.json()

    const key = await prisma.apiKey.findFirst({ where: { id, userId: user.id } })
    if (!key) return NextResponse.json({ error: "Key not found" }, { status: 404 })

    const updated = await prisma.apiKey.update({
      where: { id },
      data: { ...(isActive !== undefined && { isActive }), ...(name !== undefined && { name }) },
    })
    return NextResponse.json({ key: updated })
  } catch (error) {
    console.error("[API Key PATCH] Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getServerUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    const { id } = await params
    const key = await prisma.apiKey.findFirst({ where: { id, userId: user.id } })
    if (!key) return NextResponse.json({ error: "Key not found" }, { status: 404 })
    await prisma.apiKey.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[API Key DELETE] Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
