import { NextResponse } from "next/server"
import { getSiteSettings, saveSiteSettings } from "@/lib/site-settings"

export async function GET() {
  const settings = getSiteSettings()
  return NextResponse.json({ settings })
}

export async function PUT(req: Request) {
  const body = await req.json().catch(() => ({}))
  const updated = saveSiteSettings(body)
  return NextResponse.json({ settings: updated })
}
