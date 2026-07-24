import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { requireAdminAuth } from "@/lib/admin-auth"

async function trySupabaseList() {
  const supabase = createAdminClient()
  if (!supabase) return null
  const { data, error } = await supabase.from("shipping_methods").select("*").order("created_at", { ascending: false })
  if (error || !data || data.length === 0) return null
  return data
}

async function trySupabaseCreate(item: Record<string, unknown>) {
  const supabase = createAdminClient()
  if (!supabase) return null
  const { data, error } = await supabase.from("shipping_methods").insert([item]).select().single()
  if (error || !data) return null
  return data
}

export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const supabaseItems = await trySupabaseList()
    if (supabaseItems) {
      return NextResponse.json({ methods: supabaseItems })
    }
    return NextResponse.json({ methods: [] })
  } catch {
    return NextResponse.json({ methods: [] })
  }
}

export async function POST(request: Request) {
  const adminAuth = requireAdminAuth(request, "settings.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const body = await request.json()

    const required = ["name", "cost"]
    for (const field of required) {
      if (body[field] === undefined || body[field] === null || String(body[field]).trim() === "") {
        return NextResponse.json({ error: `فیلد ${field} الزامی است` }, { status: 400 })
      }
    }

    const item = {
      id: `ship-${Date.now()}`,
      name: String(body.name).trim(),
      cost: Number(body.cost) || 0,
      free_threshold: Number(body.freeThreshold) || 0,
      estimated_days: String(body.estimatedDays || "").trim(),
      active: body.active !== false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    const supabaseResult = await trySupabaseCreate(item)
    if (supabaseResult) {
      return NextResponse.json({ method: supabaseResult }, { status: 201 })
    }

    return NextResponse.json({ method: item }, { status: 201 })
  } catch {
    return NextResponse.json({ error: "خطا در ایجاد روش حمل" }, { status: 500 })
  }
}
