import { NextRequest, NextResponse } from "next/server"
import { searchProducts, autocomplete } from "@/lib/services/searchService"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

// ─── Product Search API ───────────────────────────────────────────
// Uses the lightweight in-memory search service (lru-cache + static
// catalog). No Elasticsearch or database required.
// GET /api/search
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") || ""
  const category = req.nextUrl.searchParams.get("category") || ""
  const brand = req.nextUrl.searchParams.get("brand") || ""
  const badge = req.nextUrl.searchParams.get("badge") || ""
  const minPrice = req.nextUrl.searchParams.get("minPrice")
  const maxPrice = req.nextUrl.searchParams.get("maxPrice")
  const minRating = req.nextUrl.searchParams.get("minRating")
  const sort = req.nextUrl.searchParams.get("sort") || "relevance"
  const page = Math.max(1, Number(req.nextUrl.searchParams.get("page") || "1"))
  const limit = Math.min(50, Number(req.nextUrl.searchParams.get("limit") || "20"))
  const suggest = req.nextUrl.searchParams.get("suggest") === "true"

  if (suggest && q.length >= 2) {
    const suggestions = (await autocomplete(q, 8)).map((s) => ({
      id: s.id,
      title: s.name,
      titleEn: s.nameEn,
      slug: s.slug,
      image: s.image,
      price: s.price,
      brand: s.brand,
    }))
    return NextResponse.json({ success: true, query: q, suggestions })
  }

  const result = await searchProducts({
    query: q,
    category,
    brand,
    badge,
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    minRating: minRating ? Number(minRating) : undefined,
    sort,
    page,
    limit,
  })

  return NextResponse.json({
    success: true,
    query: q,
    correctedQuery: null,
    count: result.results.length,
    total: result.total,
    page,
    totalPages: Math.ceil(result.total / limit),
    results: result.results,
    aggregations: result.aggregations,
    fallback: true,
  })
}
