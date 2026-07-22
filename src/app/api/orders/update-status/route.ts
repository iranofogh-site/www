import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { recordMovement } from "@/lib/inventory"

async function trySupabaseUpdateStatus(id: string, status: string) {
  const supabase = createAdminClient()
  if (!supabase) return null
  const { data, error } = await supabase.from("orders").update({ status, updated_at: new Date().toISOString() }).eq("id", id).select().single()
  if (error || !data) return null
  return data
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { id, status } = body

    if (!id || !status) {
      return NextResponse.json({ error: "شناسه و وضعیت سفارش الزامی است" }, { status: 400 })
    }

    const supabaseResult = await trySupabaseUpdateStatus(id, status)
    if (supabaseResult) {
      // On cancel/return, restock the items (best-effort).
      if (status === "cancelled" || status === "returned") {
        try {
          const supabase = createAdminClient()
          if (supabase) {
            const { data: order } = await supabase
              .from("orders")
              .select("order_id, items")
              .eq("id", id)
              .single()
            const orderItems: { productId?: string | null; qty?: number }[] =
              (order as any)?.items || []
            for (const it of orderItems) {
              if (it.productId) {
                // eslint-disable-next-line @typescript-eslint/no-empty-function
                recordMovement({ productId: it.productId, type: "return", quantity: Number(it.qty) || 1, reference: (order as any)?.order_id ?? id, note: status === "cancelled" ? "لغو سفارش" : "مرجوعی" }).catch(() => {})
              }
            }
          }
        } catch {
          /* ignore restock errors */
        }
      }
      return NextResponse.json({ orders: [supabaseResult] })
    }

    return NextResponse.json({ error: "سفارش یافت نشد" }, { status: 404 })
  } catch (error) {
    console.error("[orders/update-status POST]", error)
    return NextResponse.json({ error: "خطا در به‌روزرسانی وضعیت سفارش" }, { status: 500 })
  }
}
