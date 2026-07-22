import { NextResponse } from "next/server"
import { getSiteSettings } from "@/lib/site-settings"

// Public endpoint — no auth required. Returns full site metadata.
export async function GET() {
  const settings = getSiteSettings()
  return NextResponse.json({ settings })
}
