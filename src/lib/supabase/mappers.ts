import type { Product } from "@/lib/types"

export interface SupabaseProduct {
  id: string
  slug: string
  name: string
  name_en: string
  brand: string
  category: string
  sub_category: string
  price_toman: number
  old_price_toman: number | null
  cost_price: number | null
  description: string
  rating: number
  review_count: number
  stock: number
  badge: string | null
  short_desc: string
  features: string[]
  specs: { label: string; value: string }[]
  tags: string[]
  image: string | null
  featured: boolean
  best_seller: boolean
  is_new: boolean
  flash_sale: boolean
  created_at: string
  updated_at: string
}

export function mapSupabaseProduct(sp: SupabaseProduct): Product & { costPrice?: number | null; description?: string } {
  return {
    id: sp.id,
    slug: sp.slug,
    name: sp.name,
    nameEn: sp.name_en,
    brand: sp.brand,
    category: sp.category as Product["category"],
    subCategory: sp.sub_category,
    price: sp.price_toman,
    oldPrice: sp.old_price_toman ?? undefined,
    costPrice: sp.cost_price ?? undefined,
    rating: sp.rating,
    reviewCount: sp.review_count,
    stock: sp.stock,
    badge: sp.badge ?? undefined,
    shortDesc: sp.short_desc,
    description: sp.description ?? undefined,
    features: sp.features ?? [],
    specs: sp.specs ?? [],
    tags: sp.tags ?? [],
    image: sp.image ?? undefined,
    featured: sp.featured,
    bestSeller: sp.best_seller,
    isNew: sp.is_new,
    flashSale: sp.flash_sale ?? false,
  }
}

export function mapProductToSupabase(p: Partial<Product> & { costPrice?: number | null; description?: string | null; flashSale?: boolean }): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  if (p.id !== undefined) out.id = p.id
  if (p.name !== undefined) out.name = p.name
  if (p.nameEn !== undefined) out.name_en = p.nameEn
  if (p.brand !== undefined) out.brand = p.brand
  if (p.category !== undefined) out.category = p.category
  if (p.subCategory !== undefined) out.sub_category = p.subCategory
  if (p.price !== undefined) out.price_toman = p.price
  if (p.oldPrice !== undefined) out.old_price_toman = p.oldPrice ?? null
  if (p.costPrice !== undefined) out.cost_price = p.costPrice ?? null
  if (p.rating !== undefined) out.rating = p.rating
  if (p.reviewCount !== undefined) out.review_count = p.reviewCount
  if (p.stock !== undefined) out.stock = p.stock
  if (p.badge !== undefined) out.badge = p.badge ?? null
  if (p.shortDesc !== undefined) out.short_desc = p.shortDesc
  if (p.description !== undefined) out.description = p.description ?? null
  if (p.features !== undefined) out.features = p.features
  if (p.specs !== undefined) out.specs = p.specs
  if (p.tags !== undefined) out.tags = p.tags
  if (p.image !== undefined) out.image = p.image ?? null
  if (p.featured !== undefined) out.featured = p.featured
  if (p.bestSeller !== undefined) out.best_seller = p.bestSeller
  if (p.isNew !== undefined) out.is_new = p.isNew
  if (p.flashSale !== undefined) out.flash_sale = p.flashSale
  if (p.slug !== undefined) out.slug = p.slug
  return out
}
