/**
 * Supabase Seed Script
 *
 * Reads JSON data files and inserts into Supabase via the REST API.
 * Run: node scripts/seed-supabase.mjs
 *
 * Prerequisites:
 *   - .env with NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
 *   - Supabase migrations already applied
 */

import { createClient } from "@supabase/supabase-js"
import { readFileSync, existsSync } from "fs"
import { resolve, dirname } from "path"
import { fileURLToPath } from "url"

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, "..")

// Load .env manually (avoid dotenv dependency)
function loadEnv() {
  const envFiles = [".env.local", ".env"].map((f) => resolve(root, f))
  for (const file of envFiles) {
    if (!existsSync(file)) continue
    const content = readFileSync(file, "utf-8")
    for (const line of content.split("\n")) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith("#")) continue
      const eqIdx = trimmed.indexOf("=")
      if (eqIdx === -1) continue
      const key = trimmed.slice(0, eqIdx).trim()
      let val = trimmed.slice(eqIdx + 1).trim()
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1)
      }
      if (!process.env[key]) process.env[key] = val
    }
  }
}

loadEnv()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY

if (!supabaseUrl || !serviceKey) {
  console.error("❌ Missing Supabase credentials. Check .env.local")
  console.error("   NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY required")
  process.exit(1)
}

const supabase = createClient(supabaseUrl, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
})

function loadJSON(filename) {
  const filePath = resolve(root, "data", filename)
  if (!existsSync(filePath)) {
    console.warn(`⚠ File not found: data/${filename}`)
    return null
  }
  return JSON.parse(readFileSync(filePath, "utf-8"))
}

async function seedProducts() {
  const data = loadJSON("products.json")
  if (!data) return
  const products = data.products || data
  if (!Array.isArray(products) || products.length === 0) {
    console.warn("⚠ No products found in data/products.json")
    return
  }

  console.log(`📦 Seeding ${products.length} products...`)

  // Clear existing
  await supabase.from("products").delete().neq("id", "placeholder")

  // Insert in batches of 50
  const BATCH = 50
  let success = 0
  let failed = 0

  for (let i = 0; i < products.length; i += BATCH) {
    const batch = products.slice(i, i + BATCH).map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name || "",
      name_en: p.name_en || "",
      brand: p.brand || "",
      category: p.category || "",
      sub_category: p.sub_category || "",
      price_toman: p.price_toman || p.price || 0,
      old_price_toman: p.old_price_toman || p.old_price || null,
      rating: p.rating || 4.5,
      review_count: p.review_count || 0,
      stock: p.stock || 0,
      badge: p.badge || null,
      short_desc: p.short_desc || (p.description || "").slice(0, 300) || "",
      features: p.features || [],
      specs: p.specs || [],
      tags: p.tags || [],
      image: p.image || "",
      best_seller: p.best_seller || false,
      is_new: p.is_new || false,
      featured: p.featured || false,
    }))

    const { error } = await supabase.from("products").upsert(batch, {
      onConflict: "id",
      ignoreDuplicates: false,
    })

    if (error) {
      console.error(`❌ Batch ${i / BATCH + 1} failed:`, error.message)
      failed += batch.length
    } else {
      success += batch.length
      process.stdout.write(`\r  ✅ ${success} / ${products.length}`)
    }
  }

  console.log(`\n✅ Products seeded: ${success} imported, ${failed} failed`)
}

async function seedBlogs() {
  const data = loadJSON("blogs.json")
  if (!data) return
  const blogs = data.blogs || data
  if (!Array.isArray(blogs)) return

  console.log(`📝 Seeding ${blogs.length} blog posts...`)
  const { error } = await supabase.from("blogs").upsert(
    blogs.map((b) => ({
      id: b.id,
      slug: b.slug,
      title: b.title || "",
      content: b.content || "",
      excerpt: b.excerpt || "",
      image: b.image || "",
      author: b.author || "ادمین",
      tags: b.tags || [],
      published: b.published ?? true,
      created_at: b.created_at || new Date().toISOString(),
    })),
    { onConflict: "id" },
  )
  if (error) console.error("❌ Blogs seed error:", error.message)
  else console.log(`✅ ${blogs.length} blogs seeded`)
}

async function main() {
  console.log("🚀 Supabase Seed Script")
  console.log(`   URL: ${supabaseUrl}`)
  console.log("")

  await seedProducts()
  await seedBlogs()

  console.log("\n✨ Seed complete!")
}

main().catch((err) => {
  console.error("❌ Seed failed:", err)
  process.exit(1)
})
