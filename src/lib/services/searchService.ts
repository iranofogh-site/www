// ─── Search Service (infra-free, DB-aware) ────────────────────────
// Lightweight product search for a medium-sized store. Uses the
// database (Prisma) when available and falls back to the static catalog,
// with an in-memory LRU cache (lru-cache) for result memoization.
// No Elasticsearch required.

import { LRUCache } from "lru-cache"
import { products as staticProducts } from "@/data/products"
import type { Product } from "@/lib/types"
import { prisma } from "@/lib/prisma"

export interface SearchItem {
  id: string
  slug: string
  name: string
  nameEn: string
  brand: string
  category: string
  subCategory: string
  price: number
  oldPrice?: number
  rating: number
  reviewCount: number
  badge?: string
  image?: string
  shortDesc?: string
}

export interface SearchAggregations {
  brands: { value: string; count: number }[]
  categories: { value: string; count: number }[]
  badges: { value: string; count: number }[]
  priceRange: { min: number; max: number }
}

export interface SearchResult {
  results: SearchItem[]
  total: number
  aggregations: SearchAggregations
}

export interface SearchParams {
  query?: string
  category?: string
  brand?: string
  badge?: string
  minPrice?: number
  maxPrice?: number
  minRating?: number
  sort?: string
  page?: number
  limit?: number
}

function mapPrismaProduct(p: any): Product {
  let images: string[] = []
  try {
    images = JSON.parse(p.images || "[]")
  } catch {
    images = []
  }
  return {
    id: String(p.id),
    slug: p.slug || String(p.id),
    name: p.name,
    nameEn: p.nameEn || "",
    brand: p.brand || "",
    category: (p.category || "pc") as Product["category"],
    subCategory: p.subCategory || "",
    price: Number(p.price) || 0,
    oldPrice: p.oldPrice ? Number(p.oldPrice) : undefined,
    rating: Number(p.rating) || 0,
    reviewCount: Number(p.reviewCount) || 0,
    stock: Number(p.stock) || 0,
    badge: p.badge || undefined,
    shortDesc: p.shortDesc || p.description?.slice(0, 200) || "",
    description: p.description || "",
    features: [],
    specs: [],
    tags: [],
    image: images[0] || p.image || undefined,
    flashSale: Boolean(p.flashSale),
  }
}

// Cached catalog loader: prefers the DB, falls back to static seed.
let catalogPromise: Promise<Product[]> | null = null
let catalogCachedAt = 0
const CATALOG_TTL = 60_000

async function loadCatalog(): Promise<Product[]> {
  const now = Date.now()
  if (catalogPromise && now - catalogCachedAt < CATALOG_TTL) {
    return catalogPromise
  }
  catalogPromise = (async () => {
    if (process.env.DATABASE_URL) {
      try {
        const rows = await prisma.product.findMany({
          where: { isActive: true } as any,
          take: 1000,
          orderBy: { createdAt: "desc" } as any,
        })
        if (rows && rows.length > 0) return rows.map(mapPrismaProduct)
      } catch (err) {
        console.warn("[searchService] DB unavailable, using static catalog:", err)
      }
    }
    return staticProducts
  })()
  catalogCachedAt = now
  return catalogPromise
}

function toItem(p: Product): SearchItem {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    nameEn: p.nameEn,
    brand: p.brand,
    category: p.category,
    subCategory: p.subCategory,
    price: p.price,
    oldPrice: p.oldPrice,
    rating: p.rating,
    reviewCount: p.reviewCount,
    badge: p.badge,
    image: p.image,
    shortDesc: p.shortDesc,
  }
}

const cache = new LRUCache<string, SearchResult>({ max: 200, ttl: 60_000 })

function filterAndSort(list: SearchItem[], params: SearchParams): SearchItem[] {
  const q = (params.query || "").trim().toLowerCase()
  let out = list

  if (q) {
    out = out.filter(
      (i) =>
        i.name.toLowerCase().includes(q) ||
        i.nameEn.toLowerCase().includes(q) ||
        i.brand.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q) ||
        i.subCategory.toLowerCase().includes(q) ||
        (i.shortDesc || "").toLowerCase().includes(q),
    )
  }
  if (params.category && params.category !== "all") {
    out = out.filter((i) => i.category === params.category || i.subCategory === params.category)
  }
  if (params.brand) out = out.filter((i) => i.brand === params.brand)
  if (params.badge) out = out.filter((i) => i.badge === params.badge)
  if (typeof params.minPrice === "number") out = out.filter((i) => i.price >= params.minPrice!)
  if (typeof params.maxPrice === "number") out = out.filter((i) => i.price <= params.maxPrice!)
  if (typeof params.minRating === "number") out = out.filter((i) => i.rating >= params.minRating!)

  const sort = params.sort || "relevance"
  if (sort === "price_asc") out = [...out].sort((a, b) => a.price - b.price)
  else if (sort === "price_desc") out = [...out].sort((a, b) => b.price - a.price)
  else if (sort === "rating" || sort === "bestseller")
    out = [...out].sort((a, b) => b.rating - a.rating)
  else if (sort === "cheapest") out = [...out].sort((a, b) => a.price - b.price)
  else if (sort === "priciest") out = [...out].sort((a, b) => b.price - a.price)

  return out
}

function buildAggregations(list: SearchItem[]): SearchAggregations {
  const brands = new Map<string, number>()
  const categories = new Map<string, number>()
  const badges = new Map<string, number>()
  let min = Infinity
  let max = 0
  for (const i of list) {
    if (i.brand) brands.set(i.brand, (brands.get(i.brand) || 0) + 1)
    if (i.category) categories.set(i.category, (categories.get(i.category) || 0) + 1)
    if (i.badge) badges.set(i.badge, (badges.get(i.badge) || 0) + 1)
    if (i.price < min) min = i.price
    if (i.price > max) max = i.price
  }
  return {
    brands: [...brands].map(([value, count]) => ({ value, count })),
    categories: [...categories].map(([value, count]) => ({ value, count })),
    badges: [...badges].map(([value, count]) => ({ value, count })),
    priceRange: { min: min === Infinity ? 0 : min, max },
  }
}

export async function searchProducts(params: SearchParams = {}): Promise<SearchResult> {
  const key = JSON.stringify(params)
  const cached = cache.get(key)
  if (cached) return cached

  const all = (await loadCatalog()).map(toItem)
  const filtered = filterAndSort(all, params)
  const total = filtered.length
  const limit = Math.min(50, params.limit || 20)
  const page = Math.max(1, params.page || 1)
  const start = (page - 1) * limit
  const results = filtered.slice(start, start + limit)

  const result: SearchResult = { results, total, aggregations: buildAggregations(filtered) }
  cache.set(key, result)
  return result
}

export async function autocomplete(query: string, size = 8): Promise<SearchItem[]> {
  const q = query.trim().toLowerCase()
  if (q.length < 2) return []
  const all = (await loadCatalog()).map(toItem)
  return all
    .filter(
      (i) =>
        i.name.toLowerCase().includes(q) ||
        i.nameEn.toLowerCase().includes(q) ||
        i.brand.toLowerCase().includes(q),
    )
    .slice(0, size)
}

export function spellCheck(_query: string): string | null {
  return null
}
