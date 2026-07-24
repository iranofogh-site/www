import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { mapSupabaseProduct, mapProductToSupabase, type SupabaseProduct } from "@/lib/supabase/mappers"
import { updateProduct, deleteProduct, getProductById } from "@/lib/products-store"
import { requireAdminAuth } from "@/lib/admin-auth"

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  const id = decodeURIComponent(params.id)
  try {
    const local = getProductById(id)
    if (local) return NextResponse.json({ product: local })

    const supabase = createAdminClient()
    if (supabase) {
      const { data, error } = await supabase.from("products").select("*").eq("id", id).maybeSingle()
      if (!error && data) return NextResponse.json({ product: mapSupabaseProduct(data as SupabaseProduct) })
    }
    return NextResponse.json({ error: "محصول یافت نشد" }, { status: 404 })
  } catch {
    return NextResponse.json({ error: "خطا در دریافت محصول" }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const adminAuth = requireAdminAuth(request, "products.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  const id = decodeURIComponent(params.id)
  try {
    const body = await request.json()
    const local = updateProduct(id, body)
    if (local?.ok && local.product) return NextResponse.json({ product: local.product })

    const supabase = createAdminClient()
    if (supabase) {
      const mapped = mapProductToSupabase({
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
      } as any)

      const { data, error } = await supabase.from("products").update(mapped).eq("id", id).select("*").maybeSingle()
      if (!error && data) return NextResponse.json({ product: mapSupabaseProduct(data as SupabaseProduct) })
    }
    return NextResponse.json({ error: "خطا در ویرایش محصول" }, { status: 500 })
  } catch {
    return NextResponse.json({ error: "خطا در ویرایش محصول" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const adminAuth = requireAdminAuth(request, "products.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  const id = decodeURIComponent(params.id)
  try {
    const local = deleteProduct(id)
    if (local) return NextResponse.json({ success: true })

    const supabase = createAdminClient()
    if (supabase) {
      const { error } = await supabase.from("products").delete().eq("id", id)
      if (!error) return NextResponse.json({ success: true })
    }
    return NextResponse.json({ error: "محصول یافت نشد" }, { status: 404 })
  } catch {
    return NextResponse.json({ error: "خطا در حذف محصول" }, { status: 500 })
  }
}
