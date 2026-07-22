// ─── Elasticsearch Client & Index Management ──────────────────────
import { Client } from "@elastic/elasticsearch"
import { db } from "@/lib/db"

const ES_URL = process.env.ELASTICSEARCH_URL || "http://localhost:9200"
const ES_ENABLED = Boolean(process.env.ELASTICSEARCH_URL)

let client: Client | null = null

export function getEsClient(): Client {
  if (!ES_ENABLED) {
    throw new Error("Elasticsearch is not configured")
  }
  if (!client) {
    client = new Client({
      node: ES_URL,
      requestTimeout: 30_000,
      maxRetries: 3,
    })
  }
  return client
}

// ─── Index Names ────────────────────────────────────────────────
export const INDEX = {
  PRODUCTS: "iranofogh_products",
  CATEGORIES: "iranofogh_categories",
  BLOG: "iranofogh_blog",
} as const

// ─── Index Mappings ─────────────────────────────────────────────
const PRODUCT_MAPPING = {
  settings: {
    analysis: {
      analyzer: {
        persian_analyzer: {
          tokenizer: "standard",
          filter: ["lowercase", "arabic_normalization", "persian_normalization"],
        },
        edge_ngram_analyzer: {
          tokenizer: "edge_ngram",
          filter: ["lowercase"],
        },
      },
      tokenizer: {
        edge_ngram: {
          type: "edge_ngram",
          min_gram: 2,
          max_gram: 20,
          token_chars: ["letter", "digit"],
        },
      },
    },
  },
  mappings: {
    properties: {
      id: { type: "keyword" },
      slug: { type: "keyword" },
      title: {
        type: "text",
        analyzer: "persian_analyzer",
        fields: {
          completion: { type: "search_as_you_type" },
          keyword: { type: "keyword" },
        },
      },
      titleEn: {
        type: "text",
        analyzer: "standard",
        fields: { completion: { type: "search_as_you_type" } },
      },
      description: {
        type: "text",
        analyzer: "persian_analyzer",
      },
      brand: {
        type: "text",
        analyzer: "persian_analyzer",
        fields: { keyword: { type: "keyword" } },
      },
      category: { type: "keyword" },
      categoryId: { type: "keyword" },
      subCategory: { type: "keyword" },
      tags: { type: "keyword" },
      price: { type: "integer" },
      oldPrice: { type: "integer" },
      discountPrice: { type: "integer" },
      stock: { type: "integer" },
      status: { type: "keyword" },
      rating: { type: "float" },
      reviewCount: { type: "integer" },
      badge: { type: "keyword" },
      isDigital: { type: "boolean" },
      isActive: { type: "boolean" },
      images: { type: "keyword" },
      image: { type: "keyword" },
      specifications: { type: "object", enabled: false },
      createdAt: { type: "date" },
      updatedAt: { type: "date" },
    },
  },
}

const CATEGORY_MAPPING = {
  settings: {
    analysis: {
      analyzer: {
        persian_analyzer: {
          tokenizer: "standard",
          filter: ["lowercase", "arabic_normalization", "persian_normalization"],
        },
      },
    },
  },
  mappings: {
    properties: {
      id: { type: "keyword" },
      name: {
        type: "text",
        analyzer: "persian_analyzer",
        fields: { keyword: { type: "keyword" } },
      },
      slug: { type: "keyword" },
      description: { type: "text", analyzer: "persian_analyzer" },
      parentId: { type: "keyword" },
      image: { type: "keyword" },
      sortOrder: { type: "integer" },
      productCount: { type: "integer" },
      isActive: { type: "boolean" },
    },
  },
}

const BLOG_MAPPING = {
  settings: {
    analysis: {
      analyzer: {
        persian_analyzer: {
          tokenizer: "standard",
          filter: ["lowercase", "arabic_normalization", "persian_normalization"],
        },
      },
    },
  },
  mappings: {
    properties: {
      id: { type: "keyword" },
      slug: { type: "keyword" },
      title: {
        type: "text",
        analyzer: "persian_analyzer",
        fields: { completion: { type: "search_as_you_type" } },
      },
      excerpt: { type: "text", analyzer: "persian_analyzer" },
      content: { type: "text", analyzer: "persian_analyzer" },
      category: { type: "keyword" },
      author: { type: "text" },
      tags: { type: "keyword" },
      status: { type: "keyword" },
      image: { type: "keyword" },
      createdAt: { type: "date" },
      updatedAt: { type: "date" },
    },
  },
}

// ─── Initialize Indices ─────────────────────────────────────────
export async function ensureIndices(): Promise<void> {
  const es = getEsClient()

  const indices = [
    { name: INDEX.PRODUCTS, mapping: PRODUCT_MAPPING },
    { name: INDEX.CATEGORIES, mapping: CATEGORY_MAPPING },
    { name: INDEX.BLOG, mapping: BLOG_MAPPING },
  ]

  for (const idx of indices) {
    const exists = await es.indices.exists({ index: idx.name })
    if (!exists) {
      await es.indices.create({
        index: idx.name,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        body: idx.mapping as any,
      })
      console.log(`[ES] Created index: ${idx.name}`)
    }
  }
}

// ─── Delete & Recreate Indices ──────────────────────────────────
export async function recreateIndices(): Promise<void> {
  const es = getEsClient()

  for (const name of Object.values(INDEX)) {
    const exists = await es.indices.exists({ index: name })
    if (exists) {
      await es.indices.delete({ index: name })
    }
  }

  await ensureIndices()
  console.log("[ES] All indices recreated")
}

// ─── Search Function ────────────────────────────────────────────
export interface SearchOptions {
  query: string
  index?: string[]
  filters?: Record<string, string | string[] | number[] | { gte?: number; lte?: number }>
  sort?: string
  order?: "asc" | "desc"
  from?: number
  size?: number
  fields?: string[]
}

export interface SearchResult<T = Record<string, unknown>> {
  hits: {
    _id: string
    _score: number
    _index: string
    _source: T
  }[]
  total: number
  aggregations?: Record<string, unknown>
}

async function fallbackSearchProducts(
  options: SearchOptions,
): Promise<SearchResult> {
  const { query, filters = {}, sort, from = 0, size = 20 } = options

  const where: Record<string, unknown> = { isActive: true }

  if (query) {
    where.OR = [
      { name: { contains: query } },
      { description: { contains: query } },
      { nameEn: { contains: query } },
      { brand: { contains: query } },
    ]
  }

  const category = filters.category
  if (category && category !== "all") {
    where.category = Array.isArray(category) ? { in: category } : category
  }
  if (filters.brand) {
    where.brand = Array.isArray(filters.brand) ? { in: filters.brand } : filters.brand
  }
  if (filters.badge) {
    where.badge = Array.isArray(filters.badge) ? { in: filters.badge } : filters.badge
  }
  if (filters.price && typeof filters.price === "object" && !Array.isArray(filters.price)) {
    const range = filters.price as { gte?: number; lte?: number }
    const priceFilter: Record<string, number> = {}
    if (range.gte !== undefined) priceFilter.gte = range.gte
    if (range.lte !== undefined) priceFilter.lte = range.lte
    where.price = priceFilter
  }
  if (filters.rating) {
    where.rating = { gte: Number(filters.rating) }
  }

  const orderBy: Record<string, string> =
    sort === "price_asc" ? { price: "asc" } :
    sort === "price_desc" ? { price: "desc" } :
    sort === "newest" ? { createdAt: "desc" } :
    sort === "rating" ? { rating: "desc" } :
    sort === "popular" || sort === "bestseller" ? { reviewCount: "desc" } :
    { createdAt: "desc" }

  const [rows, total] = await Promise.all([
    db.product.findMany({
      where: where as never,
      orderBy: orderBy as never,
      skip: from,
      take: size,
      include: { categoryRel: { select: { name: true, slug: true } } },
    }),
    db.product.count({ where: where as never }),
  ])

  const hits = rows.map((p) => {
    let firstImage: string | null = null
    try {
      const parsed = JSON.parse(p.images || "[]")
      if (Array.isArray(parsed) && parsed.length > 0) firstImage = parsed[0]
    } catch {
      // ignore malformed image JSON
    }
    return {
      _id: String(p.id),
      _score: 0,
      _index: INDEX.PRODUCTS,
      _source: {
        id: p.id,
        slug: p.categoryRel?.slug || p.id,
        title: p.name,
        titleEn: p.nameEn,
        brand: p.brand,
        category: p.categoryRel?.name || p.category,
        subCategory: p.subCategory,
        price: p.price,
        oldPrice: p.oldPrice,
        rating: p.rating,
        reviewCount: p.reviewCount,
        badge: p.badge,
        image: firstImage,
      } as Record<string, unknown>,
    }
  })

  return { hits, total }
}

export async function searchProducts(
  options: SearchOptions
): Promise<SearchResult> {
  const {
    query,
    filters = {},
    sort,
    order = "desc",
    from = 0,
    size = 20,
  } = options

  let es: Client
  try {
    es = getEsClient()
  } catch {
    return fallbackSearchProducts(options)
  }

  // Build must clauses
  const must: Record<string, unknown>[] = query
    ? [
        {
          multi_match: {
            query,
            fields: [
              "title^3",
              "titleEn^2",
              "brand^2",
              "description",
              "tags",
              "subCategory",
            ],
            type: "best_fields",
            fuzziness: "AUTO",
          },
        },
      ]
    : [{ match_all: {} }]

  // Build filter clauses
  const filter: Record<string, unknown>[] = []
  for (const [key, value] of Object.entries(filters)) {
    if (!value || (Array.isArray(value) && value.length === 0)) continue

    if (key === "price") {
      const range = value as { gte?: number; lte?: number }
      const rangeFilter: Record<string, unknown> = { range: { price: {} } }
      if (range.gte !== undefined) (rangeFilter.range as Record<string, Record<string, unknown>>).price!.gte = range.gte
      if (range.lte !== undefined) (rangeFilter.range as Record<string, Record<string, unknown>>).price!.lte = range.lte
      filter.push(rangeFilter)
    } else if (key === "rating") {
      filter.push({ range: { rating: { gte: Number(value) } } })
    } else {
      const values = Array.isArray(value) ? value : [value]
      if (values.length === 1) {
        filter.push({ term: { [key]: values[0] } })
      } else {
        filter.push({ terms: { [key]: values } })
      }
    }
  }

  // Default: only active, published products
  filter.push({ term: { isActive: true } })
  filter.push({ term: { status: "published" } })

  // Build sort
  let sortClause: Record<string, unknown>[] = []
  if (sort && sort !== "relevance") {
    const sortMap: Record<string, string> = {
      price_asc: "price",
      price_desc: "price",
      newest: "createdAt",
      rating: "rating",
      popular: "reviewCount",
      bestseller: "reviewCount",
    }
    const field = sortMap[sort]
    if (field) {
      sortClause = [{ [field]: { order: sort === "price_asc" ? "asc" : "desc" } }]
    }
  }

  const body: Record<string, unknown> = {
    query: { bool: { must, filter } },
    from,
    size,
    sort: sortClause.length > 0 ? sortClause : [{ _score: { order: "desc" } }],
    aggs: {
      brands: { terms: { field: "brand.keyword", size: 20 } },
      categories: { terms: { field: "category", size: 20 } },
      badges: { terms: { field: "badge", size: 10 } },
      price_range: {
        stats: { field: "price" },
      },
      avg_rating: {
        stats: { field: "rating" },
      },
    },
  }

  let response
  try {
    response = await es.search({
      index: INDEX.PRODUCTS,
      body,
    })
  } catch {
    return fallbackSearchProducts(options)
  }

  const hits = (response.hits.hits || []).map((h) => ({
    _id: h._id as string,
    _score: h._score ?? 0,
    _index: h._index as string,
    _source: h._source as Record<string, unknown>,
  }))

  return {
    hits,
    total: typeof response.hits.total === "number"
      ? response.hits.total
      : (response.hits.total as { value: number })?.value ?? 0,
    aggregations: response.aggregations as Record<string, unknown> | undefined,
  }
}

// ─── Autocomplete / Suggest ─────────────────────────────────────
export async function autocomplete(query: string, size = 8) {
  if (!ES_ENABLED) return []
  const es = getEsClient()

  const response = await es.search({
    index: INDEX.PRODUCTS,
    body: {
      _source: ["title", "titleEn", "slug", "image", "price", "brand"],
      query: {
        multi_match: {
          query,
          fields: ["title.completion", "titleEn.completion", "brand"],
          type: "bool_prefix",
        },
      },
      size,
    },
  })

  return (response.hits.hits || []).map((h) => ({
    id: h._id,
    title: (h._source as Record<string, unknown>).title,
    titleEn: (h._source as Record<string, unknown>).titleEn,
    slug: (h._source as Record<string, unknown>).slug,
    image: (h._source as Record<string, unknown>).image,
    price: (h._source as Record<string, unknown>).price,
    brand: (h._source as Record<string, unknown>).brand,
    score: h._score,
  }))
}

// ─── Spell Correction (Did You Mean?) ────────────────────────────
export async function spellCheck(query: string): Promise<string | null> {
  if (!ES_ENABLED) return null
  const es = getEsClient()

  const response = await es.search({
    index: INDEX.PRODUCTS,
    body: {
      suggest: {
        text: query,
        did_you_mean: {
          phrase: {
            field: "title",
            size: 1,
            gram_size: 3,
            direct_generator: [
              {
                field: "title",
                suggest_mode: "always",
              },
            ],
          },
        },
      },
    },
  })

  const suggestions = response.suggest as Record<string, unknown> | undefined
  if (!suggestions) return null

  const didYouMean = suggestions.did_you_mean as { options: { text: string }[] }[] | undefined
  if (!didYouMean || didYouMean.length === 0) return null

  const options = didYouMean[0]?.options
  if (!options || options.length === 0) return null

  return options[0].text
}
