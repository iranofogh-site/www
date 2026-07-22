import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerUser } from "@/lib/auth-api"
import { randomBytes } from "crypto"

function generateApiKey(): string {
  return `iof_${randomBytes(24).toString("hex")}`
}

// GET /api/api-keys - List API keys
export async function GET() {
  try {
    const user = await getServerUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const keys = await prisma.apiKey.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        key: true,
        permissions: true,
        lastUsedAt: true,
        expiresAt: true,
        isActive: true,
        createdAt: true,
      },
    })

    return NextResponse.json({ keys })
  } catch (error) {
    console.error("[API Keys GET] Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST /api/api-keys - Create a new API key
export async function POST(request: Request) {
  try {
    const user = await getServerUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { name, permissions, expiresInDays } = await request.json()
    if (!name) return NextResponse.json({ error: "Name is required" }, { status: 400 })

    const key = generateApiKey()
    const expiresAt = expiresInDays
      ? new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000)
      : null

    const apiKey = await prisma.apiKey.create({
      data: {
        name,
        key,
        userId: user.id,
        permissions: JSON.stringify(permissions || []),
        expiresAt,
      },
    })

    return NextResponse.json(
      { key: apiKey, message: "API key created. Save it now - it won't be shown again." },
      { status: 201 }
    )
  } catch (error) {
    console.error("[API Keys POST] Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// DELETE /api/api-keys - Delete an API key
export async function DELETE(request: Request) {
  try {
    const user = await getServerUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { keyId } = await request.json()
    if (!keyId) return NextResponse.json({ error: "Key ID required" }, { status: 400 })

    const key = await prisma.apiKey.findFirst({
      where: { id: keyId, userId: user.id },
    })
    if (!key) return NextResponse.json({ error: "Key not found" }, { status: 404 })

    await prisma.apiKey.delete({ where: { id: keyId } })
    return NextResponse.json({ success: true, message: "API key deleted" })
  } catch (error) {
    console.error("[API Keys DELETE] Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
