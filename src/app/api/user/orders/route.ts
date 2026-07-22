import { NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { orders as staticOrders } from "@/data/orders"

async function trySupabaseByPhone(phone: string) {
  const supabase = createAdminClient()
  if (!supabase) return null
  const { data, error } = await supabase.from("orders").select("*").eq("customer_phone", phone).order("created_at", { ascending: false })
  if (error || !data) return null
  return data
}

export async function GET(request: NextRequest) {
  try {
    const phone = request.nextUrl.searchParams.get("phone")
    if (!phone) {
      return NextResponse.json({ error: "شماره موبایل الزامی است" }, { status: 400 })
    }

    const supabaseOrders = await trySupabaseByPhone(phone)
    if (supabaseOrders) {
      return NextResponse.json({ orders: supabaseOrders })
    }

    const orders = staticOrders
      .filter((o: any) => o.customerPhone === phone)
      .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    return NextResponse.json({ orders })
  } catch (error) {
    console.error("[user/orders GET]", error)
    return NextResponse.json({ error: "خطا در دریافت سفارش‌ها" }, { status: 500 })
  }
}
