import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerUser } from "@/lib/auth-api"

export async function GET() {
  try {
    const user = await getServerUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    return NextResponse.json({ enabled: user.twoFactor, method: user.twoFactor ? "otp" : null })
  } catch (error) {
    console.error("[2FA GET] Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await getServerUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { enable, code } = await request.json()
    if (enable && (!code || code.length < 4)) {
      return NextResponse.json({ error: "Verification code required" }, { status: 400 })
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { twoFactor: enable },
    })

    return NextResponse.json({
      success: true,
      enabled: enable,
      message: enable ? "ورود دو مرحله‌ای فعال شد" : "ورود دو مرحله‌ای غیرفعال شد",
    })
  } catch (error) {
    console.error("[2FA POST] Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
