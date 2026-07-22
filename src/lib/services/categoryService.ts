// ─── Category Service ────────────────────────────────────────────
// Business logic for product + blog categories, previously inline in
// src/app/api/admin/categories/route.ts.

import { db } from "@/lib/db"

export interface CategoryView {
  id: string
  name: string
  slug: string
  description: string
  parentId: string | null
  type: "product" | "blog"
  createdAt: string
  productCount: number
}

export interface CreateCategoryInput {
  name: string
  slug?: string
  description?: string
  parentId?: string | null
  type?: "product" | "blog"
}

function slugify(name: string): string {
  return (name || "").trim().replace(/\s+/g, "-").toLowerCase()
}

export async function listCategories(): Promise<CategoryView[]> {
  const [categories, blogCategories] = await Promise.all([
    db.category.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { sortOrder: "asc" },
    }),
    db.blogCategory.findMany({
      include: { _count: { select: { articles: true } } },
      orderBy: { name: "asc" },
    }),
  ])

  return [
    ...categories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description || "",
      parentId: c.parentId,
      type: "product" as const,
      createdAt: c.createdAt.toISOString(),
      productCount: c._count.products,
    })),
    ...blogCategories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description || "",
      parentId: null,
      type: "blog" as const,
      createdAt: c.createdAt.toISOString(),
      productCount: c._count.articles,
    })),
  ]
}

export async function createCategory(
  input: CreateCategoryInput,
): Promise<{ category?: CategoryView; error?: string }> {
  if (!input.name?.trim()) return { error: "نام دسته‌بندی الزامی است" }

  const finalSlug = input.slug || slugify(input.name)
  const type = input.type || "product"

  if (type === "blog") {
    const existing = await db.blogCategory.findUnique({ where: { slug: finalSlug } })
    if (existing) return { error: "این اسلاگ قبلاً ثبت شده است" }
    const cat = await db.blogCategory.create({
      data: { name: input.name.trim(), slug: finalSlug, description: input.description || "" },
    })
    return {
      category: {
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        description: cat.description || "",
        parentId: null,
        type: "blog",
        createdAt: cat.createdAt.toISOString(),
        productCount: 0,
      },
    }
  }

  const existing = await db.category.findUnique({ where: { slug: finalSlug } })
  if (existing) return { error: "این اسلاگ قبلاً ثبت شده است" }
  const cat = await db.category.create({
    data: {
      name: input.name.trim(),
      slug: finalSlug,
      description: input.description || "",
      parentId: input.parentId || null,
    },
  })
  return {
    category: {
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description || "",
      parentId: cat.parentId,
      type: "product",
      createdAt: cat.createdAt.toISOString(),
      productCount: 0,
    },
  }
}

export async function updateCategory(input: {
  id: string
  name?: string
  slug?: string
  description?: string
  parentId?: string | null
  type?: "product" | "blog"
}): Promise<void> {
  const data: Record<string, unknown> = {}
  if (input.name) data.name = input.name.trim()
  if (input.slug) data.slug = input.slug
  if (input.description !== undefined) data.description = input.description
  if (input.parentId !== undefined) data.parentId = input.parentId || null

  if (input.type === "blog") {
    await db.blogCategory.update({ where: { id: input.id }, data })
  } else {
    await db.category.update({ where: { id: input.id }, data })
  }
}

export async function deleteCategory(id: string, type: string): Promise<void> {
  if (type === "blog") {
    await db.blogCategory.delete({ where: { id } })
  } else {
    await db.category.delete({ where: { id } })
  }
}
