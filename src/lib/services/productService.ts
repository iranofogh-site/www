import { createAdminClient } from "@/lib/supabase/admin"
import { mapSupabaseProduct, type SupabaseProduct } from "@/lib/supabase/mappers"
import { products as staticProducts } from "@/data/products"
import type { Product } from "@/lib/types"

export function applyFlashSaleFilters<T extends { flashSale?: boolean; oldPrice?: number; price: number }>(
  products: T[],
  flashSale: boolean,
): T[] {
  if (!flashSale) return products
  return products.filter((p) => p.flashSale || (p.oldPrice != null && p.oldPrice > p.price))
}

async function trySupabaseList(category?: string | null): Promise<Product[] | null> {
  try {
    const supabase = createAdminClient()
    if (!supabase) return null
    let query = supabase.from("products").select("*").order("created_at", { ascending: false })
    if (category && category !== "all") {
      query = query.eq("category", category)
    }
    const { data, error } = await query
    if (error || !data || data.length === 0) return null
    return data.map((p: unknown) => mapSupabaseProduct(p as SupabaseProduct))
  } catch {
    return null
  }
}

async function trySupabaseSingle(key: "slug" | "id", value: string): Promise<Product | null> {
  try {
    const supabase = createAdminClient()
    if (!supabase) return null
    const { data, error } = await supabase.from("products").select("*").eq(key, value).single()
    if (error || !data) return null
    return mapSupabaseProduct(data as SupabaseProduct)
  } catch {
    return null
  }
}

function getRelated(slug: string, all: Product[]): Product[] {
  return all.filter((p) => p.slug !== slug).slice(0, 4)
}

export async function getProductList(
  category?: string | null,
  flashSale = false,
): Promise<{ products: Product[] }> {
  const fromSupabase = await trySupabaseList(category)
  if (fromSupabase) return { products: applyFlashSaleFilters(fromSupabase, flashSale) }

  let productsRaw = staticProducts
  if (category && category !== "all") {
    productsRaw = productsRaw.filter((p) => p.category === category)
  }
  return { products: applyFlashSaleFilters(productsRaw, flashSale) }
}

export async function getProductById(id: string): Promise<Product | null> {
  const fromSupabase = await trySupabaseSingle("id", id)
  if (fromSupabase) return fromSupabase
  return staticProducts.find((p) => p.id === id) ?? null
}

export async function getProductBySlug(
  slug: string,
): Promise<{ product: Product; products: Product[] } | null> {
  const fromSupabase = await trySupabaseSingle("slug", slug)
  if (fromSupabase) {
    const all = (await trySupabaseList()) ?? staticProducts
    return { product: fromSupabase, products: [fromSupabase, ...getRelated(slug, all)] }
  }
  const fromMemory = staticProducts.find((p) => p.slug === slug) ?? null
  if (fromMemory) {
    return { product: fromMemory, products: [fromMemory, ...getRelated(slug, staticProducts)] }
  }
  return null
}
