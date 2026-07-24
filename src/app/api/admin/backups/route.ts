import { NextResponse } from "next/server"
import {
  listUnsynced,
  getLocalById,
} from "@/lib/fallback-store"
import { syncRecordToSupabase, syncAllUnsynced } from "@/lib/supabase-sync"
import { startAutoSync } from "@/lib/auto-sync"
import { requireAdminAuth } from "@/lib/admin-auth"

startAutoSync()

export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const resources = ["orders", "products"]
    const result: { resource: string; unsynced: number; items: unknown[] }[] = []
    for (const r of resources) {
      const unsynced = await listUnsynced(r)
      result.push({ resource: r, unsynced: unsynced.length, items: unsynced })
    }
    return NextResponse.json({ resources: result })
  } catch (error) {
    console.error("[admin/backups GET]", error)
    return NextResponse.json({ resources: [] }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const adminAuth = requireAdminAuth(request, "settings.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const body = await request.json()
    const resource = String(body.resource || "")
    const id = body.id !== undefined ? String(body.id) : null
    const syncAll = body.sync === "all"

    if (!["orders", "products"].includes(resource)) {
      return NextResponse.json({ error: "منبع نامعتبر" }, { status: 400 })
    }

    if (syncAll) {
      const synced = await syncAllUnsynced(resource)
      return NextResponse.json({ synced })
    }

    if (!id) {
      return NextResponse.json({ error: "شناسه مشخص نشده است" }, { status: 400 })
    }

    const rec = await getLocalById(resource, id)
    if (!rec) {
      return NextResponse.json({ error: "رکورد بکاپ یافت نشد" }, { status: 404 })
    }

    const res = await syncRecordToSupabase(resource, rec)
    if (!res.ok) {
      return NextResponse.json({ error: res.reason || "همگام‌سازی ناموفق" }, { status: 400 })
    }
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error("[admin/backups POST]", error)
    return NextResponse.json({ error: "خطا در همگام‌سازی" }, { status: 500 })
  }
}
