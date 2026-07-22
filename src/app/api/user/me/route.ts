import { NextResponse } from "next/server"
import { verify } from "jsonwebtoken"
import { findById, findByEmailOrPhone } from "@/lib/local-users"

const JWT_SECRET = process.env.JWT_SECRET || ""

export async function GET(request: Request) {
  try {
    const cookie = request.headers.get("cookie") || ""
    const match = cookie.match(/user-token=([^;]+)/)
    if (!match) {
      return NextResponse.json({ user: null })
    }

    const token = decodeURIComponent(match[1])
    const decoded = verify(token, JWT_SECRET) as { id?: string; email?: string; phone?: string }

    // Look up the user by id, falling back to email/phone (only if non-empty)
    let user = decoded.id ? findById(decoded.id) : undefined
    if (!user) {
      const lookup = decoded.email?.trim() || decoded.phone?.trim() || ""
      if (lookup) {
        user = findByEmailOrPhone(lookup)
      }
    }

    if (!user) {
      return NextResponse.json({ user: null })
    }

    const { passwordHash: _ph, ...rest } = user
    void _ph

    return NextResponse.json({
      user: {
        id: rest.id,
        name: rest.name,
        email: rest.email,
        phone: rest.phone,
        hasPassword: !!user.passwordHash,
        points: rest.points || 0,
        referralCode: rest.referralCode || "",
      },
    })
  } catch {
    return NextResponse.json({ user: null })
  }
}
