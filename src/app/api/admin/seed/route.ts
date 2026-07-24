import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { products as seedData } from "@/data/products"
import { requireAdminAuth } from "@/lib/admin-auth"

export async function POST(request: Request) {
  const adminAuth = requireAdminAuth(request, "settings.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const supabase = createAdminClient()
    if (!supabase) {
      return NextResponse.json({ error: "Supabase سرویس در دسترس نیست" }, { status: 503 })
    }

    try {
      await supabase.from("products").delete()
    } catch {
      // Silently ignore if table doesn't exist yet
    }

    const rows = seedData.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      name_en: p.nameEn ?? "",
      brand: p.brand,
      category: p.category,
      sub_category: p.subCategory ?? "",
      price_toman: p.price,
      old_price_toman: p.oldPrice ?? null,
      rating: p.rating ?? 4.5,
      review_count: p.reviewCount ?? 0,
      stock: p.stock ?? 0,
      badge: p.badge ?? null,
      short_desc: p.shortDesc ?? "",
      image: p.image ?? null,
      features: p.features ?? [],
      specs: p.specs ?? [],
      tags: p.tags ?? [],
      best_seller: p.bestSeller ?? false,
      is_new: p.isNew ?? false,
      featured: p.featured ?? false,
      flash_sale: (p as any).flashSale ?? false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }))

    const { error } = await supabase.from("products").upsert(rows, { onConflict: "slug" })
    if (error) throw error

    return NextResponse.json({ message: `${rows.length} محصول با موفقیت سید شد.` })
  } catch (error: unknown) {
    console.error("[admin/seed POST]", error)
    const unknownError = error as unknown
    const msg =
      (typeof unknownError === "object" && unknownError !== null && "message" in unknownError
        ? (unknownError as { message?: string }).message
        : undefined) ??
      (typeof unknownError === "object" && unknownError !== null && "error_description" in unknownError
        ? (unknownError as { error_description?: string }).error_description
        : undefined) ??
      (typeof unknownError === "object" && unknownError !== null && "msg" in unknownError
        ? (unknownError as { msg?: string }).msg
        : undefined) ??
      String(unknownError)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
