import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { getUserFromRequest } from "@/lib/auth-api"

// GET /api/cart — fetch current user's cart items with product details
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

    const { data: cartRows, error } = await supabase
      .from("cart_items")
      .select("id, product_id, quantity")
      .eq("user_id", user.id)

    if (error || !cartRows || cartRows.length === 0) {
      return NextResponse.json({ items: [] })
    }

    // Fetch product details for each cart item
    const productIds = cartRows.map((r: { product_id: string }) => r.product_id)
    const { data: products } = await supabase
      .from("products")
      .select("id, slug, name, name_en, brand, category, sub_category, price_toman, old_price_toman, image, rating, review_count, stock, badge")
      .in("id", productIds)

    interface ProductRow {
      id: string; slug: string; name: string; name_en: string;
      brand: string; category: string; sub_category: string;
      price_toman: number; old_price_toman: number | null;
      image: string | null; rating: number; review_count: number;
      stock: number; badge: string | null;
    }

    const productMap = new Map<string, ProductRow>(
      (products || []).map((p: ProductRow) => [p.id, p]),
    )

    const items = cartRows.map((row: { id: string; product_id: string; quantity: number }) => {
      const p = productMap.get(row.product_id) as ProductRow | undefined
      return {
        id: row.id,
        productId: row.product_id,
        name: p?.name ?? "",
        nameEn: p?.name_en ?? "",
        brand: p?.brand ?? "",
        category: p?.category ?? "",
        subCategory: p?.sub_category ?? "",
        price: p?.price_toman ?? 0,
        oldPrice: p?.old_price_toman ?? undefined,
        image: p?.image ?? undefined,
        qty: row.quantity,
      }
    })

    return NextResponse.json({ items })
  } catch (err) {
    console.error("[cart GET]", err)
    return NextResponse.json({ items: [] })
  }
}

// POST /api/cart — replace cart items for the current user
export async function POST(request: Request) {
  try {
    const user = getUserFromRequest(request)
    if (!user) {
      return NextResponse.json({ error: "لطفاً ابتدا وارد حساب خود شوید" }, { status: 401 })
    }

    const body = await request.json()
    const { items } = body as { items?: { productId: string; qty: number }[] }

    if (!Array.isArray(items)) {
      return NextResponse.json({ error: "فرمت داده‌ها صحیح نیست" }, { status: 400 })
    }

    const supabase = createAdminClient()
    if (!supabase) {
      return NextResponse.json({ error: "خطا در ارتباط با پایگاه داده" }, { status: 500 })
    }

    // Delete all existing cart items for user
    await supabase.from("cart_items").delete().eq("user_id", user.id)

    // Insert new items (if any)
    if (items.length > 0) {
      const rows = items.map((item) => ({
        id: `cart-${user.id}-${item.productId}`,
        user_id: user.id,
        product_id: item.productId,
        quantity: Math.max(1, item.qty || 1),
      }))

      const { error } = await supabase.from("cart_items").insert(rows)
      if (error) {
        console.error("[cart POST] insert error:", error.message)
        return NextResponse.json({ error: "خطا در ذخیره سبد خرید" }, { status: 500 })
      }
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error("[cart POST]", err)
    return NextResponse.json({ error: "خطا در ذخیره سبد خرید" }, { status: 500 })
  }
}
