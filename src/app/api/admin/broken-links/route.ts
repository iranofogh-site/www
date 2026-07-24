import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { listProducts } from "@/lib/products-store"
import { requireAdminAuth } from "@/lib/admin-auth"

export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const urls: { url: string; sourceUrl: string; sourceType: string }[] = []

    const products = listProducts()
    for (const p of products) {
      urls.push({ url: `/products/${p.slug}`, sourceUrl: `Product: ${p.name}`, sourceType: "product" })
    }

    const articles = await db.blogArticle.findMany({
      select: { id: true, slug: true, title: true },
      take: 100,
    })
    for (const a of articles) {
      urls.push({ url: `/blog/${a.slug}`, sourceUrl: `Blog: ${a.title}`, sourceType: "blog" })
    }

    const categories = await db.category.findMany({
      select: { id: true, slug: true, name: true },
      take: 100,
    })
    for (const c of categories) {
      urls.push({ url: `/category/${c.slug}`, sourceUrl: `Category: ${c.name}`, sourceType: "category" })
    }

    const pages = await db.page.findMany({
      select: { id: true, slug: true, title: true },
      take: 100,
    })
    for (const p of pages) {
      urls.push({ url: `/${p.slug}`, sourceUrl: `Page: ${p.title}`, sourceType: "page" })
    }

    const staticUrls = [
      "/", "/blog", "/about", "/contact", "/services",
      "/portfolio", "/faq", "/terms", "/privacy",
    ]
    for (const u of staticUrls) {
      urls.push({ url: u, sourceUrl: "صفحه ثابت", sourceType: "static" })
    }

    return NextResponse.json({ urls })
  } catch {
    return NextResponse.json({ error: "خطا در جمع‌آوری لینک‌ها" }, { status: 500 })
  }
}
