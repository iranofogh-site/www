import { NextResponse } from "next/server"
import { getSiteSettings, saveSiteSettings } from "@/lib/site-settings"
import { requireAdminAuth } from "@/lib/admin-auth"

export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  const settings = getSiteSettings()
  return NextResponse.json({ settings })
}

export async function PUT(req: Request) {
  const adminAuth = requireAdminAuth(req, "settings.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  const body = await req.json().catch(() => ({}))
  const updated = saveSiteSettings(body)
  return NextResponse.json({ settings: updated })
}
