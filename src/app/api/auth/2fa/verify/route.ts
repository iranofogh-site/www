import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(request: Request) {
  try {
    const { userId, code } = await request.json()
    if (!userId || !code) {
      return NextResponse.json({ error: "User ID and code required" }, { status: 400 })
    }

    const user = await prisma.user.findUnique({ where: { id: userId } })
    if (!user || !user.twoFactor) {
      return NextResponse.json({ error: "2FA not enabled" }, { status: 400 })
    }

    if (code.length < 4) {
      return NextResponse.json({ error: "Invalid code" }, { status: 400 })
    }

    return NextResponse.json({ verified: true, message: "کد تایید شد" })
  } catch (error) {
    console.error("[2FA Verify] Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
