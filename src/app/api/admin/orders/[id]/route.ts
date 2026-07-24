import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { getOrderById, updateOrder, deleteOrder } from "@/lib/orders-store"
import { requireAdminAuth } from "@/lib/admin-auth"

interface Params { params: Promise<{ id: string }> }

export async function GET(request: Request, { params }: Params) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const { id } = await params

    const supabase = createAdminClient()
    if (supabase) {
      try {
        const { data, error } = await supabase.from("orders").select("*").eq("id", id).single()
        if (!error && data) {
          return NextResponse.json({ order: data })
        }
      } catch {
        // fall through
      }
    }

    const order = getOrderById(id)
    if (!order) {
      return NextResponse.json({ error: "سفارش یافت نشد" }, { status: 404 })
    }
    return NextResponse.json({ order, localBackup: true })
  } catch (error) {
    console.error("[admin/orders/[id] GET]", error)
    return NextResponse.json({ error: "خطا در دریافت سفارش" }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: Params) {
  const adminAuth = requireAdminAuth(request, "orders.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const { id } = await params
    const body = await request.json()

    // Try Supabase first
    const supabase = createAdminClient()
    if (supabase) {
      try {
        const updates: Record<string, unknown> = {}
        if (body.status !== undefined) updates.status = String(body.status)
        if (body.paymentMethod !== undefined) updates.payment_method = String(body.paymentMethod)
        if (Object.keys(updates).length > 0) {
          const { data, error } = await supabase
            .from("orders")
            .update(updates)
            .eq("id", id)
            .select()
            .single()
          if (!error && data) {
            return NextResponse.json({ order: data })
          }
        }
      } catch {
        // fall through to file store
      }
    }

    const result = updateOrder(id, body)
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 404 })
    }
    return NextResponse.json({ order: result.order, localBackup: true })
  } catch (error) {
    console.error("[admin/orders/[id] PUT]", error)
    return NextResponse.json({ error: "خطا در به‌روزرسانی سفارش" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: Params) {
  const adminAuth = requireAdminAuth(request, "orders.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const { id } = await params

    const supabase = createAdminClient()
    if (supabase) {
      try {
        await supabase.from("orders").delete().eq("id", id)
      } catch {
        // fall through
      }
    }

    const deleted = deleteOrder(id)
    if (!deleted) {
      return NextResponse.json({ error: "سفارش یافت نشد" }, { status: 404 })
    }
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error("[admin/orders/[id] DELETE]", error)
    return NextResponse.json({ error: "خطا در حذف سفارش" }, { status: 500 })
  }
}
