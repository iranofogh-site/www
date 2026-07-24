import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { mapProductToSupabase, type SupabaseProduct } from "@/lib/supabase/mappers"
import { createProduct } from "@/lib/products-store"
import * as XLSX from "xlsx"
import { requireAdminAuth } from "@/lib/admin-auth"

export const runtime = "nodejs"

function parseList(value: unknown): string[] {
  if (value === undefined || value === null || String(value).trim() === "") return []
  return String(value)
    .split(/[،,|]/)
    .map((s) => s.trim())
    .filter(Boolean)
}

function parseSpecs(value: unknown): { label: string; value: string }[] {
  if (!value) return []
  // فرمت: "برند: داهوا | رزولوشن: 4K"
  return String(value)
    .split(/[،,|]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((pair) => {
      const idx = pair.indexOf(":")
      if (idx > 0) {
        return { label: pair.slice(0, idx).trim(), value: pair.slice(idx + 1).trim() }
      }
      return { label: pair, value: "" }
    })
}

function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, 60) || `product-${Date.now()}`
  )
}

export async function POST(request: Request) {
  const adminAuth = requireAdminAuth(request, "products.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const formData = await request.formData()
    const file = formData.get("file") as File | null
    if (!file) {
      return NextResponse.json({ error: "فایل اکسل ارسال نشده است" }, { status: 400 })
    }

    const buf = Buffer.from(await file.arrayBuffer())
    const wb = XLSX.read(buf, { type: "buffer" })
    const sheetName = wb.SheetNames[0]
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[sheetName], {
      defval: "",
      raw: false,
    })

    if (rows.length === 0) {
      return NextResponse.json({ error: "فایل اکسل خالی است" }, { status: 400 })
    }

    const created: string[] = []
    const errors: { row: number; message: string }[] = []

    const supabase = createAdminClient()

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i]
      const name = String(r["نام محصول"] ?? r["name"] ?? "").trim()
      const brand = String(r["برند"] ?? r["brand"] ?? "").trim()
      const category = String(r["دسته‌بندی"] ?? r["category"] ?? "").trim().toLowerCase()
      const priceRaw = String(r["قیمت (تومان)"] ?? r["price"] ?? "").trim()

      if (!name || !brand || !category || !priceRaw) {
        errors.push({ row: i + 2, message: "فیلدهای اجباری (نام، برند، دسته‌بندی، قیمت) خالی است" })
        continue
      }

      const price = Number(priceRaw.replace(/[^0-9.]/g, ""))
      if (isNaN(price)) {
        errors.push({ row: i + 2, message: "قیمت نامعتبر است" })
        continue
      }

      const payload = {
        name,
        nameEn: String(r["نام انگلیسی"] ?? r["nameEn"] ?? "").trim(),
        brand,
        category,
        subCategory: String(r["زیردسته"] ?? r["subCategory"] ?? "").trim(),
        price,
        costPrice: Number(String(r["قیمت تمام‌شده"] ?? r["costPrice"] ?? "").replace(/[^0-9.]/g, "")) || null,
        oldPrice: Number(String(r["قیمت قبلی"] ?? r["oldPrice"] ?? "").replace(/[^0-9.]/g, "")) || null,
        stock: Number(String(r["موجودی"] ?? r["stock"] ?? "0").replace(/[^0-9.]/g, "")) || 0,
        badge: String(r["نشان"] ?? r["badge"] ?? "").trim() || null,
        shortDesc: String(r["توضیح کوتاه"] ?? r["shortDesc"] ?? "").trim(),
        description: String(r["توضیحات"] ?? r["description"] ?? "").trim(),
        image: String(r["تصویر"] ?? r["image"] ?? "").trim() || null,
        features: parseList(r["ویژگی‌ها"] ?? r["features"]),
        specs: parseSpecs(r["مشخصات"] ?? r["specs"]),
        tags: parseList(r["تگ‌ها"] ?? r["tags"]),
        bestSeller: String(r["پرفروش"] ?? r["bestSeller"] ?? "")
          .trim()
          .includes("بله"),
        isNew: String(r["جدید"] ?? r["isNew"] ?? "")
          .trim()
          .includes("بله"),
        featured: String(r["ویژه"] ?? r["featured"] ?? "")
          .trim()
          .includes("بله"),
        flashSale: String(r["حراج"] ?? r["flashSale"] ?? "")
          .trim()
          .includes("بله"),
        slug: slugify(name + "-" + brand),
      }

      try {
        if (supabase) {
          const mapped = mapProductToSupabase(payload as any)
          const { data, error } = await supabase.from("products").insert(mapped).select("*").single()
          if (!error && data) {
            created.push(name)
            continue
          }
        }
        // fallback به فایل store
        createProduct(payload as any)
        created.push(name)
      } catch (e) {
        errors.push({ row: i + 2, message: e instanceof Error ? e.message : "خطای ناشناخته" })
      }
    }

    return NextResponse.json({
      success: true,
      created: created.length,
      failed: errors.length,
      errors,
    })
  } catch (error) {
    console.error("[admin/products/import] error", error)
    return NextResponse.json({ error: "خطا در پردازش فایل اکسل" }, { status: 500 })
  }
}
