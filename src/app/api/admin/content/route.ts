import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { requireAdminAuth } from "@/lib/admin-auth"

const DEFAULTS: Record<string, string> = {
  "site.title": "ایران افق | Iran Ofogh | ویدئو پروژکتور و دوربین مداربسته با گارانتی",
  "site.description": "فروشگاه تخصصی ویدئو پروژکتور، دوربین مداربسته داهوا، برق خورشیدی و قطعات کامپیوتر",
  "contact.phone": "۰۲۱-۹۱۳۰۰۸۵۸",
  "contact.email": "info@iranofogh.site",
  "contact.address": "کرج، گلشهر، خیابان امام حسین، پلاک ۲۳۴",
}

async function trySupabaseGet() {
  const supabase = createAdminClient()
  if (!supabase) return null
  const { data, error } = await supabase.from("site_content").select("*")
  if (error || !data || data.length === 0) return null
  return Object.fromEntries(data.map((r: { key: string; value: string }) => [r.key, r.value]))
}

async function trySupabaseUpsert(items: Record<string, string>) {
  const supabase = createAdminClient()
  if (!supabase) return null
  const rows = Object.entries(items).map(([key, value]) => ({ key, value }))
  const { error } = await supabase.from("site_content").upsert(rows, { onConflict: "key" })
  return !error ? rows.length : 0
}

export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const supabaseContent = await trySupabaseGet()
    if (supabaseContent && Object.keys(supabaseContent).length > 0) {
      return NextResponse.json({ content: supabaseContent })
    }
    return NextResponse.json({ content: { ...DEFAULTS } })
  } catch {
    return NextResponse.json({ content: { ...DEFAULTS } })
  }
}

export async function PUT(request: Request) {
  const adminAuth = requireAdminAuth(request, "content.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const body = await request.json()
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "بدنه درخواست نامعتبر است" }, { status: 400 })
    }

    const upserted = await trySupabaseUpsert(body)
    if (upserted !== null) {
      return NextResponse.json({ updated: upserted })
    }

    return NextResponse.json({ updated: Object.keys(body).length })
  } catch {
    return NextResponse.json({ error: "خطا در به‌روزرسانی محتوا" }, { status: 500 })
  }
}
