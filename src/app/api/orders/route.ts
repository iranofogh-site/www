import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import {
  upsertLocal,
  markLocalSynced,
  stripMeta,
  type LocalRecord,
} from "@/lib/fallback-store"
import { startAutoSync } from "@/lib/auto-sync"
import { recordMovement } from "@/lib/inventory"

startAutoSync()

interface CheckoutItem {
  productId?: string | null
  name: string
  price: number
  qty: number
}

interface CheckoutBody {
  customerName?: string
  customerPhone?: string
  customerEmail?: string
  address?: string
  city?: string
  postalCode?: string
  notes?: string
  items?: CheckoutItem[]
  subtotal?: number
  discount?: number
  shipping?: number
  total?: number
  paymentMethod?: string
}

async function trySupabaseCreate(order: Record<string, unknown>) {
  const supabase = createAdminClient()
  if (!supabase) return null
  try {
    const { data, error } = await supabase.from("orders").insert([order]).select().single()
    if (error || !data) return null
    return data
  } catch {
    return null
  }
}

// POST /api/orders — public checkout endpoint
export async function POST(request: Request) {
  let orderPayload: Record<string, unknown> | null = null
  try {
    const body = (await request.json()) as CheckoutBody

    const requiredFields: (keyof CheckoutBody)[] = [
      "customerName",
      "customerPhone",
      "address",
      "city",
    ]
    for (const f of requiredFields) {
      if (!body[f] || String(body[f]).trim() === "") {
        return NextResponse.json({ error: `فیلد ${f} الزامی است` }, { status: 400 })
      }
    }

    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json({ error: "سبد خرید خالی است" }, { status: 400 })
    }

    const items = body.items.map((it) => ({
      productId: it.productId ?? null,
      name: String(it.name),
      price: Number(it.price) || 0,
      qty: Number(it.qty) || 1,
    }))

    const subtotal = items.reduce((sum, it) => sum + it.price * it.qty, 0)
    const discount = Number(body.discount) || 0
    const shipping = Number(body.shipping) || 0
    const total = subtotal - discount + shipping

    const orderId = `IO-${Date.now().toString(36).toUpperCase()}`

    orderPayload = {
      id: `o-${Date.now()}`,
      order_id: orderId,
      customer_name: String(body.customerName).trim(),
      customer_phone: String(body.customerPhone).trim(),
      customer_email: body.customerEmail ? String(body.customerEmail).trim() : "",
      shipping_address: String(body.address).trim(),
      city: String(body.city).trim(),
      postal_code: body.postalCode ? String(body.postalCode).trim() : null,
      notes: body.notes ? String(body.notes).trim() : null,
      subtotal,
      discount,
      shipping,
      total,
      status: "pending",
      payment_method: body.paymentMethod === "online" ? "online" : "cod",
      items,
    }

    // 1) Always persist locally first — this is the safety net.
    await upsertLocal("orders", orderPayload, false)

    // 2) Try to sync to Supabase.
    const supabaseResult = await trySupabaseCreate(orderPayload)
    if (supabaseResult) {
      await markLocalSynced("orders", String(orderPayload.id))
      // Log stock-out for each sold item (best-effort; never blocks the order).
      for (const it of items) {
        if (it.productId) {
          // eslint-disable-next-line @typescript-eslint/no-empty-function
          recordMovement({ productId: it.productId, type: "out", quantity: it.qty, reference: orderId, note: "فروش (ثبت سفارش)" }).catch(() => {})
        }
      }
      const mapped = {
        ...supabaseResult,
        orderId: supabaseResult.order_id,
        customerName: supabaseResult.customer_name,
        customerPhone: supabaseResult.customer_phone,
        customerEmail: supabaseResult.customer_email,
        address: supabaseResult.shipping_address,
        postalCode: supabaseResult.postal_code,
        paymentMethod: supabaseResult.payment_method,
      }
      return NextResponse.json({ order: mapped }, { status: 201 })
    }

    // 3) Supabase unreachable: the order is safe in the local backup.
    const localRec = (await upsertLocal("orders", orderPayload, false)) as LocalRecord
    return NextResponse.json(
      {
        order: stripMeta(localRec),
        pendingSync: true,
        message:
          "سفارش در بکاپ محلی ثبت شد و پس از اتصال سوپابیس به‌طور خودکار همگام‌سازی می‌شود.",
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("[orders POST]", error)
    // Never lose the order: keep whatever we managed to build in the local backup.
    try {
      if (orderPayload) {
        const localRec = (await upsertLocal("orders", orderPayload, false)) as LocalRecord
        return NextResponse.json(
          {
            order: stripMeta(localRec),
            pendingSync: true,
            message: "خطا در ارتباط با سوپابیس؛ سفارش در بکاپ محلی ذخیره شد.",
          },
          { status: 201 },
        )
      }
    } catch {
      /* ignore */
    }
    return NextResponse.json({ error: "خطا در ثبت سفارش" }, { status: 500 })
  }
}
