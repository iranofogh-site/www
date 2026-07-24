import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { requireAdminAuth } from "@/lib/admin-auth"

async function findMethod(id: string) {
  const supabase = createAdminClient()
  if (!supabase) return null
  const { data, error } = await supabase.from("shipping_methods").select("*").eq("id", id).maybeSingle()
  if (error || !data) return null
  return data
}

async function updateMethodSupabase(id: string, body: Record<string, unknown>) {
  const supabase = createAdminClient()
  if (!supabase) return null
  const { data, error } = await supabase.from("shipping_methods").update(body).eq("id", id).select("*").maybeSingle()
  if (error || !data) return null
  return data
}

async function deleteMethodSupabase(id: string) {
  const supabase = createAdminClient()
  if (!supabase) return false
  const { error } = await supabase.from("shipping_methods").delete().eq("id", id)
  return !error
}

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  const id = decodeURIComponent(params.id)
  const method = await findMethod(id)
  if (!method) return NextResponse.json({ error: "روش حمل یافت نشد" }, { status: 404 })
  return NextResponse.json({ method })
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const adminAuth = requireAdminAuth(request, "settings.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  const id = decodeURIComponent(params.id)
  try {
    const body = await request.json()
    const updated = await updateMethodSupabase(id, {
      name: body.name,
      cost: Number(body.cost) || 0,
      free_threshold: Number(body.freeThreshold) || 0,
      estimated_days: String(body.estimatedDays ?? body.estimated_days ?? "").trim(),
      active: body.active ?? true,
      updated_at: new Date().toISOString(),
    })
    if (updated) return NextResponse.json({ method: updated })
    return NextResponse.json({ error: "خطا در ویرایش روش حمل" }, { status: 500 })
  } catch {
    return NextResponse.json({ error: "خطا در ویرایش روش حمل" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const adminAuth = requireAdminAuth(request, "settings.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  const id = decodeURIComponent(params.id)
  const ok = await deleteMethodSupabase(id)
  if (ok) return NextResponse.json({ success: true })
  return NextResponse.json({ error: "روش حمل یافت نشد" }, { status: 404 })
}
