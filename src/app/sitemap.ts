import type { MetadataRoute } from "next"

const BASE_URL = "https://iranofogh.site"

const STATIC_ROUTES = [
  { url: "/", priority: 1, freq: "daily" as const },
  { url: "/products", priority: 0.9, freq: "daily" as const },
  { url: "/services", priority: 0.8, freq: "weekly" as const },
  { url: "/about", priority: 0.7, freq: "monthly" as const },
  { url: "/contact", priority: 0.7, freq: "monthly" as const },
  { url: "/terms", priority: 0.5, freq: "monthly" as const },
  { url: "/privacy", priority: 0.5, freq: "monthly" as const },
  { url: "/downloads", priority: 0.6, freq: "weekly" as const },
  { url: "/blog", priority: 0.8, freq: "daily" as const },
  { url: "/blog/educational", priority: 0.6, freq: "weekly" as const },
  { url: "/user", priority: 0.4, freq: "monthly" as const },
  { url: "/cart", priority: 0.3, freq: "monthly" as const },
]

const CATEGORIES = [
  { slug: "projector", name: "ویدئو پروژکتور" },
  { slug: "solar", name: "برق خورشیدی" },
  { slug: "pc", name: "قطعات کامپیوتر" },
  { slug: "security", name: "دوربین مداربسته" },
]

const TAGS = [
  { slug: "epson", name: "اپسون" },
  { slug: "optoma", name: "اپتوما" },
  { slug: "dahua", name: "داهوا" },
  { slug: "benq", name: "بنکیو" },
  { slug: "lg", name: "الجی" },
  { slug: "samsung", name: "سامسونگ" },
]

async function getProducts() {
  try {
    const res = await fetch(`${BASE_URL}/api/products`, { next: { revalidate: 3600 } })
    if (!res.ok) return []
    const json = await res.json()
    return Array.isArray(json) ? json : json?.products || []
  } catch {
    return []
  }
}

async function getBlogArticles() {
  try {
    const res = await fetch(`${BASE_URL}/api/blog`, { next: { revalidate: 3600 } })
    if (!res.ok) return []
    const json = await res.json()
    return Array.isArray(json) ? json : json?.articles || []
  } catch {
    return []
  }
}

async function getPages() {
  try {
    const res = await fetch(`${BASE_URL}/api/pages`, { next: { revalidate: 3600 } })
    if (!res.ok) return []
    const json = await res.json()
    return Array.isArray(json) ? json : json?.pages || []
  } catch {
    return []
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const urls: MetadataRoute.Sitemap = STATIC_ROUTES.map((r) => ({
    url: `${BASE_URL}${r.url}`,
    lastModified: new Date(),
    changeFrequency: r.freq,
    priority: r.priority,
  }))

  // Category pages
  for (const cat of CATEGORIES) {
    urls.push({
      url: `${BASE_URL}/category/${cat.slug}`,
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 0.85,
    })
  }

  // Tag pages
  for (const tag of TAGS) {
    urls.push({
      url: `${BASE_URL}/tag/${tag.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })
  }

  const [products, articles, pages] = await Promise.all([getProducts(), getBlogArticles(), getPages()])

  for (const p of products) {
    if (p?.slug) {
      urls.push({
        url: `${BASE_URL}/products/${p.slug}`,
        lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
        changeFrequency: "weekly" as const,
        priority: 0.75,
      })
    }
  }

  for (const a of articles) {
    if (a?.slug) {
      urls.push({
        url: `${BASE_URL}/blog/${a.slug}`,
        lastModified: a.updatedAt ? new Date(a.updatedAt) : new Date(),
        changeFrequency: "monthly" as const,
        priority: 0.6,
      })
    }
  }

  // Custom CMS pages
  for (const page of pages) {
    if (page?.slug && page?.status === "published" && !["about", "contact", "services"].includes(page.slug)) {
      urls.push({
        url: `${BASE_URL}/page/${page.slug}`,
        lastModified: page.updatedAt ? new Date(page.updatedAt) : new Date(),
        changeFrequency: "monthly" as const,
        priority: 0.5,
      })
    }
  }

  return urls
}
