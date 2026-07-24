import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { requireAdminAuth } from "@/lib/admin-auth"

async function trySupabaseList() {
  const supabase = createAdminClient()
  if (!supabase) return null
  const { data, error } = await supabase.from("discounts").select("*").order("created_at", { ascending: false })
  if (error || !data || data.length === 0) return null
  return data
}

async function trySupabaseCreate(item: Record<string, unknown>) {
  const supabase = createAdminClient()
  if (!supabase) return null
  const { data, error } = await supabase.from("discounts").insert([item]).select().single()
  if (error || !data) return null
  return data
}

export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const supabaseItems = await trySupabaseList()
    if (supabaseItems) {
      return NextResponse.json({ discounts: supabaseItems })
    }
    return NextResponse.json({ discounts: [] })
  } catch {
    return NextResponse.json({ discounts: [] })
  }
}

export async function POST(request: Request) {
  const adminAuth = requireAdminAuth(request, "discounts.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const body = await request.json()

    const required = ["code", "value"]
    for (const field of required) {
      if (body[field] === undefined || body[field] === null || String(body[field]).trim() === "") {
        return NextResponse.json({ error: `فیلد ${field} الزامی است` }, { status: 400 })
      }
    }

    const item = {
      id: `discount-${Date.now()}`,
      code: String(body.code).trim().toUpperCase(),
      type: body.type === "flat" ? "flat" : "percent",
      value: Number(body.value) || 0,
      min_purchase: Number(body.minPurchase) || 0,
      usage_limit: Number(body.usageLimit) || 0,
      used_count: 0,
      active: body.active !== false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    const supabaseResult = await trySupabaseCreate(item)
    if (supabaseResult) {
      return NextResponse.json({ discount: supabaseResult }, { status: 201 })
    }

    return NextResponse.json({ discount: item }, { status: 201 })
  } catch {
    return NextResponse.json({ error: "خطا در ایجاد تخفیف" }, { status: 500 })
  }
}
