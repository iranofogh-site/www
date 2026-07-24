// ─── Search Indexer: Index Prisma data into Elasticsearch ────────
import { prisma } from "@/lib/prisma"
import {
  getEsClient,
  INDEX,
  ensureIndices,
  recreateIndices,
} from "@/lib/elasticsearch"

function parseImages(imagesJson: string): string[] {
  try {
    const parsed = JSON.parse(imagesJson || "[]")
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

// ─── Index a single product ─────────────────────────────────────
export async function indexProduct(productId: string): Promise<void> {
  const es = getEsClient()
  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: { categoryRel: true },
  })

  if (!product) {
    await es.delete({ index: INDEX.PRODUCTS, id: productId }, { ignore: [404] })
    return
  }

  const imageList = parseImages(product.images)

  const doc = {
    id: product.id,
    name: product.name,
    nameEn: product.nameEn || "",
    description: product.description,
    brand: product.brand || "",
    category: product.categoryRel?.name || product.category || "",
    categoryId: product.categoryId || "",
    subCategory: product.subCategory || "",
    price: product.price,
    oldPrice: product.oldPrice || 0,
    stock: product.stock,
    rating: product.rating,
    reviewCount: product.reviewCount,
    badge: product.badge || "",
    isActive: product.isActive,
    images: imageList,
    image: imageList[0] || "",
    specs: product.specs || "",
    features: product.features || "",
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
  }

  await es.index({
    index: INDEX.PRODUCTS,
    id: product.id,
    body: doc,
  })
}

// ─── Index all products ─────────────────────────────────────────
export async function indexAllProducts(batchSize = 100): Promise<number> {
  let indexed = 0
  let cursor: string | undefined

  while (true) {
    const products = await prisma.product.findMany({
      take: batchSize,
      ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
      orderBy: { id: "asc" },
      include: { categoryRel: true },
    })

    if (products.length === 0) break

    const es = getEsClient()
    const body: Record<string, unknown>[] = []

    for (const product of products) {
      const imageList = parseImages(product.images)
      body.push({ index: { _index: INDEX.PRODUCTS, _id: product.id } })
      body.push({
        id: product.id,
        name: product.name,
        nameEn: product.nameEn || "",
        description: product.description,
        brand: product.brand || "",
        category: product.categoryRel?.name || product.category || "",
        categoryId: product.categoryId || "",
        subCategory: product.subCategory || "",
        price: product.price,
        oldPrice: product.oldPrice || 0,
        stock: product.stock,
        rating: product.rating,
        reviewCount: product.reviewCount,
        badge: product.badge || "",
        isActive: product.isActive,
        images: imageList,
        image: imageList[0] || "",
        specs: product.specs || "",
        features: product.features || "",
        createdAt: product.createdAt.toISOString(),
        updatedAt: product.updatedAt.toISOString(),
      })
    }

    if (body.length > 0) {
      await es.bulk({ body, refresh: true })
    }

    indexed += products.length
    cursor = products[products.length - 1].id
  }

  return indexed
}

// ─── Index categories ───────────────────────────────────────────
export async function indexAllCategories(): Promise<number> {
  const es = getEsClient()
  await ensureIndices()

  const categories = await prisma.category.findMany({
    include: { _count: { select: { products: true } } },
  })

  for (const cat of categories) {
    await es.index({
      index: INDEX.CATEGORIES,
      id: cat.id,
      body: {
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        description: cat.description || "",
        parentId: cat.parentId || null,
        image: cat.image || "",
        sortOrder: cat.sortOrder,
        productCount: cat._count.products,
        isActive: cat.isActive,
      },
    })
  }

  return categories.length
}

// ─── Index blog articles ────────────────────────────────────────
export async function indexAllBlogs(): Promise<number> {
  const es = getEsClient()
  await ensureIndices()

  const articles = await prisma.blogArticle.findMany({
    include: { categoryRel: true },
  })

  for (const article of articles) {
    await es.index({
      index: INDEX.BLOG,
      id: article.id,
      body: {
        id: article.id,
        slug: article.slug,
        title: article.title,
        excerpt: article.excerpt,
        content: article.content,
        category: article.categoryRel?.name || article.category,
        author: article.author,
        tags: JSON.parse(article.tags || "[]"),
        status: article.status,
        image: article.image || "",
        createdAt: article.createdAt.toISOString(),
        updatedAt: article.updatedAt.toISOString(),
      },
    })
  }

  return articles.length
}

// ─── Full reindex ───────────────────────────────────────────────
export async function fullReindex(): Promise<{
  products: number
  categories: number
  blogs: number
}> {
  await recreateIndices()

  const [products, categories, blogs] = await Promise.all([
    indexAllProducts(),
    indexAllCategories(),
    indexAllBlogs(),
  ])

  console.log(`[ES Reindex] Products: ${products}, Categories: ${categories}, Blogs: ${blogs}`)
  return { products, categories, blogs }
}
