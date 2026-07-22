import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { getUserFromRequest } from "@/lib/auth-api"

// GET /api/wishlist — fetch current user's wishlist with product details
export async function GET(request: Request) {
  try {
    const user = getUserFromRequest(request)
    if (!user) {
      return NextResponse.json({ items: [] })
    }

    const supabase = createAdminClient()
    if (!supabase) {
      return NextResponse.json({ items: [] })
    }

    const { data: wishRows, error } = await supabase
      .from("wishlist_items")
      .select("product_id, created_at")
      .eq("user_id", user.id)

    if (error || !wishRows || wishRows.length === 0) {
      return NextResponse.json({ items: [] })
    }

    const productIds = wishRows.map((r: { product_id: string }) => r.product_id)
    const { data: products } = await supabase
      .from("products")
      .select("id, name, name_en, brand, category, sub_category, price_toman, old_price_toman, image")
      .in("id", productIds)

    interface ProductRow {
      id: string; name: string; name_en: string; brand: string;
      category: string; sub_category: string; price_toman: number;
      old_price_toman: number | null; image: string | null;
    }

    const productMap = new Map<string, ProductRow>(
      (products || []).map((p: ProductRow) => [p.id, p]),
    )

    const addedAtMap = new Map<string, string>()
    for (const r of wishRows) {
      addedAtMap.set(r.product_id, String(r.created_at))
    }

    const items = wishRows.map((row) => {
      const p = productMap.get(row.product_id) as ProductRow | undefined
      const addedAtStr = addedAtMap.get(row.product_id)
      return {
        productId: row.product_id,
        name: p?.name ?? "",
        brand: p?.brand ?? "",
        category: p?.category ?? "",
        subCategory: p?.sub_category ?? "",
        price: p?.price_toman ?? 0,
        oldPrice: p?.old_price_toman ?? undefined,
        image: p?.image ?? undefined,
        addedAt: addedAtStr ? new Date(addedAtStr).getTime() : Date.now(),
      }
    })

    return NextResponse.json({ items })
  } catch (err) {
    console.error("[wishlist GET]", err)
    return NextResponse.json({ items: [] })
  }
}

// POST /api/wishlist — add item to wishlist
export async function POST(request: Request) {
  try {
    const user = getUserFromRequest(request)
    if (!user) {
      return NextResponse.json({ error: "لطفاً ابتدا وارد حساب خود شوید" }, { status: 401 })
    }

    const body = await request.json()
    const { productId } = body as { productId?: string }

    if (!productId) {
      return NextResponse.json({ error: "شناسه محصول الزامی است" }, { status: 400 })
    }

    const supabase = createAdminClient()
    if (!supabase) {
      return NextResponse.json({ error: "خطا در ارتباط با پایگاه داده" }, { status: 500 })
    }

    // Check if already exists
    const { data: existing } = await supabase
      .from("wishlist_items")
      .select("id")
      .eq("user_id", user.id)
      .eq("product_id", productId)
      .maybeSingle()

    if (existing) {
      return NextResponse.json({ success: true, message: "محصول قبلاً در لیست علاقه‌مندی‌ها وجود دارد" })
    }

    const { error } = await supabase.from("wishlist_items").insert({
      id: `wish-${user.id}-${productId}`,
      user_id: user.id,
      product_id: productId,
    })

    if (error) {
      console.error("[wishlist POST] insert error:", error.message)
      return NextResponse.json({ error: "خطا در افزودن به علاقه‌مندی‌ها" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error("[wishlist POST]", err)
    return NextResponse.json({ error: "خطا در افزودن به علاقه‌مندی‌ها" }, { status: 500 })
  }
}
