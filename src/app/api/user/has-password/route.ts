import { NextResponse } from "next/server"
import { hasPassword } from "@/lib/local-users"

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const phone = url.searchParams.get("phone") || ""
    if (!phone) {
      return NextResponse.json({ hasPassword: false })
    }
    return NextResponse.json({ hasPassword: hasPassword(phone) })
  } catch {
    return NextResponse.json({ hasPassword: false })
  }
}
