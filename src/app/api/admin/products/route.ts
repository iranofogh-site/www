import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { mapSupabaseProduct, mapProductToSupabase, type SupabaseProduct } from "@/lib/supabase/mappers"
import { listProducts, createProduct, seedFromStatic } from "@/lib/products-store"
import { requireAdminAuth } from "@/lib/admin-auth"

export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const url = new URL(request.url)
    const category = url.searchParams.get("category")
    const limit = url.searchParams.get("limit")
    const max = limit ? Number(limit) : undefined

    // Ensure store has data
    seedFromStatic()

    // Try Supabase first
    try {
      const supabase = createAdminClient()
      if (supabase) {
        let query = supabase.from("products").select("*").order("created_at", { ascending: false }).limit(max ?? 1000)
        if (category && category !== "all") {
          query = query.eq("category", category)
        }
        const { data, error } = await query
        if (!error && data && data.length > 0) {
          const products = data.map((p: unknown) => mapSupabaseProduct(p as SupabaseProduct))
          if (max) return NextResponse.json({ products: products.slice(0, max) })
          return NextResponse.json({ products })
        }
      }
    } catch {
      // fallback to file store
    }

    let products = listProducts()
    if (category && category !== "all") {
      products = products.filter((p) => p.category === category)
    }
    if (max) products = products.slice(0, max)
    return NextResponse.json({ products })
  } catch (error) {
    console.error("[admin/products GET]", error)
    return NextResponse.json({ products: [] })
  }
}

export async function POST(request: Request) {
  const adminAuth = requireAdminAuth(request, "products.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const body = await request.json()

    const required = ["name", "brand", "category", "price"]
    for (const field of required) {
      if (body[field] === undefined || body[field] === null || String(body[field]).trim() === "") {
        return NextResponse.json({ error: `فیلد ${field} الزامی است` }, { status: 400 })
      }
    }

    // Try Supabase first
    try {
      const supabase = createAdminClient()
      if (supabase) {
        const payload = {
          name: body.name,
          nameEn: body.nameEn || "",
          brand: body.brand,
          category: body.category,
          subCategory: body.subCategory || "",
          price: Number(body.price),
          costPrice: body.costPrice ? Number(body.costPrice) : null,
          oldPrice: body.oldPrice ? Number(body.oldPrice) : null,
          stock: Number(body.stock) || 0,
          badge: body.badge || null,
          shortDesc: body.shortDesc || "",
          description: body.description || "",
          image: body.image || null,
          bestSeller: Boolean(body.bestSeller),
          isNew: Boolean(body.isNew),
          featured: Boolean(body.featured),
          flashSale: Boolean(body.flashSale),
        }
        const mapped = mapProductToSupabase(payload as any)
        const { data, error } = await supabase.from("products").insert(mapped).select("*").single()
        if (!error && data) {
          const product = mapSupabaseProduct(data as SupabaseProduct)
          return NextResponse.json({ product }, { status: 201 })
        }
      }
    } catch {
      // fallback to file store
    }

    const result = createProduct({
      name: body.name,
      nameEn: body.nameEn,
      brand: body.brand,
      category: body.category,
      subCategory: body.subCategory,
      price: Number(body.price),
      oldPrice: body.oldPrice ? Number(body.oldPrice) : undefined,
      costPrice: body.costPrice ? Number(body.costPrice) : undefined,
      stock: Number(body.stock) || 0,
      badge: body.badge || undefined,
      shortDesc: body.shortDesc || "",
      description: body.description,
      image: body.image || undefined,
      bestSeller: Boolean(body.bestSeller),
      isNew: Boolean(body.isNew),
      featured: Boolean(body.featured),
      flashSale: Boolean(body.flashSale),
    })

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 })
    }
    return NextResponse.json({ product: result.product }, { status: 201 })
  } catch (error) {
    console.error("[admin/products POST]", error)
    return NextResponse.json({ error: "خطا در ایجاد محصول" }, { status: 500 })
  }
}
