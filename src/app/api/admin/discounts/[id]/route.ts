import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { requireAdminAuth } from "@/lib/admin-auth"

async function findDiscount(id: string) {
  const supabase = createAdminClient()
  if (!supabase) return null
  const { data, error } = await supabase.from("discounts").select("*").eq("id", id).maybeSingle()
  if (error || !data) return null
  return data
}

async function updateDiscountSupabase(id: string, body: Record<string, unknown>) {
  const supabase = createAdminClient()
  if (!supabase) return null
  const { data, error } = await supabase.from("discounts").update({ ...body, updated_at: new Date().toISOString() }).eq("id", id).select("*").maybeSingle()
  if (error || !data) return null
  return data
}

async function deleteDiscountSupabase(id: string) {
  const supabase = createAdminClient()
  if (!supabase) return false
  const { error } = await supabase.from("discounts").delete().eq("id", id)
  return !error
}

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  const id = decodeURIComponent(params.id)
  const item = await findDiscount(id)
  if (!item) return NextResponse.json({ error: "تخفیف یافت نشد" }, { status: 404 })
  return NextResponse.json({ discount: item })
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const adminAuth = requireAdminAuth(request, "discounts.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  const id = decodeURIComponent(params.id)
  try {
    const body = await request.json()
    const updated = await updateDiscountSupabase(id, body)
    if (updated) return NextResponse.json({ discount: updated })
    return NextResponse.json({ error: "خطا در ویرایش تخفیف" }, { status: 500 })
  } catch {
    return NextResponse.json({ error: "خطا در ویرایش تخفیف" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const adminAuth = requireAdminAuth(request, "discounts.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  const id = decodeURIComponent(params.id)
  const ok = await deleteDiscountSupabase(id)
  if (ok) return NextResponse.json({ success: true })
  return NextResponse.json({ error: "تخفیف یافت نشد" }, { status: 404 })
}
