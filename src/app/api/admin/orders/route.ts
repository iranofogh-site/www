import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import {
  listOrders,
  createOrder,
  seedFromStatic,
} from "@/lib/orders-store"
import { requireAdminAuth } from "@/lib/admin-auth"

seedFromStatic()

export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")

    const supabase = createAdminClient()
    if (supabase) {
      try {
        let query = supabase.from("orders").select("*").order("created_at", { ascending: false })
        if (status && status !== "all") {
          query = query.eq("status", status)
        }
        const { data, error } = await query
        if (!error && data) {
          return NextResponse.json({ orders: data })
        }
      } catch {
        // fall through to file store
      }
    }

    const orders = listOrders(status ?? undefined)
    return NextResponse.json({ orders, localBackup: true })
  } catch (error) {
    console.error("[admin/orders GET]", error)
    return NextResponse.json({ error: "خطا در دریافت سفارش‌ها" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const adminAuth = requireAdminAuth(request, "orders.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const body = await request.json()

    const result = createOrder({
      customerName: body.customerName || body.customer_name,
      customerPhone: body.customerPhone || body.customer_phone,
      customerEmail: body.customerEmail || body.customer_email || null,
      address: body.address || body.shipping_address || "",
      city: body.city || "",
      postalCode: body.postalCode || body.postal_code || null,
      notes: body.notes || null,
      items: Array.isArray(body.items) ? body.items : [],
      subtotal: Number(body.subtotal) || 0,
      discount: Number(body.discount) || 0,
      shipping: Number(body.shipping) || 0,
      total: Number(body.total) || 0,
      paymentMethod: body.paymentMethod === "online" ? "online" : "cod",
    })

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 })
    }

    // Also try Supabase for real storage
    const supabase = createAdminClient()
    if (supabase && result.order) {
      try {
        await supabase.from("orders").insert([{
          id: result.order.id,
          order_id: result.order.orderId,
          customer_name: result.order.customerName,
          customer_phone: result.order.customerPhone,
          customer_email: result.order.customerEmail,
          shipping_address: result.order.address,
          city: result.order.city,
          postal_code: result.order.postalCode,
          notes: result.order.notes,
          items: result.order.items,
          subtotal: result.order.subtotal,
          discount: result.order.discount,
          shipping: result.order.shipping,
          total: result.order.total,
          status: result.order.status,
          payment_method: result.order.paymentMethod,
        }]).select().single()
      } catch {
        // File store is the source of truth
      }
    }

    return NextResponse.json({ order: result.order }, { status: 201 })
  } catch (error) {
    console.error("[admin/orders POST]", error)
    return NextResponse.json({ error: "خطا در ثبت سفارش" }, { status: 500 })
  }
}
