import fs from "fs"
import path from "path"
import crypto from "crypto"
import type { CategoryId } from "@/lib/types"

// Standalone (Supabase-free) product store backed by a JSON file.
// Used as fallback when Supabase is not configured.

const DATA_DIR = path.join(process.cwd(), "data")
const PRODUCTS_FILE = path.join(DATA_DIR, "products.json")

export interface StoreProduct {
  id: string
  slug: string
  name: string
  nameEn: string
  brand: string
  category: CategoryId
  subCategory: string
  price: number
  oldPrice?: number
  costPrice?: number
  rating: number
  reviewCount: number
  stock: number
  badge?: string
  shortDesc: string
  description?: string
  features: string[]
  specs: { label: string; value: string }[]
  tags: string[]
  image?: string
  featured: boolean
  bestSeller: boolean
  isNew: boolean
  flashSale?: boolean
  createdAt: string
  updatedAt: string
}

function ensureFile(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true })
  }
  if (!fs.existsSync(PRODUCTS_FILE)) {
    fs.writeFileSync(
      PRODUCTS_FILE,
      JSON.stringify({ products: [] }, null, 2),
      "utf-8",
    )
  }
}

function readAll(): StoreProduct[] {
  try {
    ensureFile()
    const raw = fs.readFileSync(PRODUCTS_FILE, "utf-8")
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed.products) ? parsed.products : []
  } catch {
    return []
  }
}

function writeAll(products: StoreProduct[]): void {
  ensureFile()
  fs.writeFileSync(PRODUCTS_FILE, JSON.stringify({ products }, null, 2), "utf-8")
}

function generateSlug(name: string, id: string): string {
  const base = name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9\u0600-\u06FF-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
  return base || `product-${id.slice(0, 6)}`
}

export function listProducts(): StoreProduct[] {
  return readAll().sort((a, b) => (a.createdAt > b.createdAt ? -1 : 1))
}

export function getProductById(id: string): StoreProduct | undefined {
  return readAll().find((p) => p.id === id)
}

export function createProduct(data: Partial<StoreProduct>): { ok: boolean; product?: StoreProduct; error?: string } {
  const name = (data.name || "").trim()
  if (!name) return { ok: false, error: "نام محصول الزامی است" }
  if (!data.brand?.trim()) return { ok: false, error: "برند محصول الزامی است" }
  if (!data.category) return { ok: false, error: "دسته‌بندی محصول الزامی است" }
  if (!data.price || data.price <= 0) return { ok: false, error: "قیمت معتبر وارد کنید" }

  const id = crypto.randomUUID()
  const now = new Date().toISOString()
  const product: StoreProduct = {
    id,
    slug: generateSlug(name, id),
    name,
    nameEn: data.nameEn || "",
    brand: data.brand.trim(),
    category: data.category as CategoryId,
    subCategory: data.subCategory || "",
    price: data.price,
    oldPrice: data.oldPrice,
    costPrice: data.costPrice,
    rating: data.rating ?? 0,
    reviewCount: data.reviewCount ?? 0,
    stock: data.stock ?? 0,
    badge: data.badge,
    shortDesc: data.shortDesc || "",
    description: data.description,
    features: data.features || [],
    specs: data.specs || [],
    tags: data.tags || [],
    image: data.image,
    featured: data.featured ?? false,
    bestSeller: data.bestSeller ?? false,
    isNew: data.isNew ?? false,
    flashSale: data.flashSale,
    createdAt: now,
    updatedAt: now,
  }
  const products = readAll()
  products.push(product)
  writeAll(products)
  return { ok: true, product }
}

export function updateProduct(
  id: string,
  data: Partial<StoreProduct>,
): { ok: boolean; product?: StoreProduct; error?: string } {
  const products = readAll()
  const idx = products.findIndex((p) => p.id === id)
  if (idx < 0) return { ok: false, error: "محصول یافت نشد" }

  const p = products[idx]
  if (data.name !== undefined) p.name = data.name.trim()
  if (data.nameEn !== undefined) p.nameEn = data.nameEn
  if (data.brand !== undefined) p.brand = data.brand.trim()
  if (data.category !== undefined) p.category = data.category as CategoryId
  if (data.subCategory !== undefined) p.subCategory = data.subCategory
  if (data.price !== undefined) p.price = data.price
  if (data.oldPrice !== undefined) p.oldPrice = data.oldPrice
  if (data.costPrice !== undefined) p.costPrice = data.costPrice
  if (data.rating !== undefined) p.rating = data.rating
  if (data.reviewCount !== undefined) p.reviewCount = data.reviewCount
  if (data.stock !== undefined) p.stock = data.stock
  if (data.badge !== undefined) p.badge = data.badge
  if (data.shortDesc !== undefined) p.shortDesc = data.shortDesc
  if (data.description !== undefined) p.description = data.description
  if (data.features !== undefined) p.features = data.features
  if (data.specs !== undefined) p.specs = data.specs
  if (data.tags !== undefined) p.tags = data.tags
  if (data.image !== undefined) p.image = data.image
  if (data.featured !== undefined) p.featured = data.featured
  if (data.bestSeller !== undefined) p.bestSeller = data.bestSeller
  if (data.isNew !== undefined) p.isNew = data.isNew
  if (data.flashSale !== undefined) p.flashSale = data.flashSale
  p.updatedAt = new Date().toISOString()
  writeAll(products)
  return { ok: true, product: p }
}

export function deleteProduct(id: string): boolean {
  const products = readAll()
  const filtered = products.filter((p) => p.id !== id)
  if (filtered.length === products.length) return false
  writeAll(filtered)
  return true
}

// Seed initial products from the static data file if the store is empty.
// Call this during app startup.
export function seedFromStatic(): void {
  const products = readAll()
  if (products.length > 0) return // already seeded

  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { products: staticProducts } = require("@/data/products") as { products: StoreProduct[] }
    if (!Array.isArray(staticProducts) || staticProducts.length === 0) return

    const now = new Date().toISOString()
    const seeded = staticProducts.map((p) => ({
      ...p,
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    }))
    writeAll(seeded)
  } catch {
    // static data not available — silently skip seeding
  }
}
