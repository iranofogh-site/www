import { NextResponse } from "next/server"
import { blogArticles } from "@/data/blog"
import { createAdminClient } from "@/lib/supabase/admin"

interface Params { params: Promise<{ slug: string }> }

async function trySupabaseBySlug(slug: string) {
  const supabase = createAdminClient()
  if (!supabase) return null
  const { data, error } = await supabase.from("blogs").select("*").eq("slug", slug).single()
  if (error || !data) return null
  return data
}

async function trySupabaseUpdate(slug: string, updates: Record<string, unknown>) {
  const supabase = createAdminClient()
  if (!supabase) return null
  const { data, error } = await supabase.from("blogs").update(updates).eq("slug", slug).select().single()
  if (error || !data) return null
  return data
}

async function trySupabaseDelete(slug: string) {
  const supabase = createAdminClient()
  if (!supabase) return null
  const { error } = await supabase.from("blogs").delete().eq("slug", slug)
  return !error
}

export async function GET(_request: Request, { params }: Params) {
  const { slug } = await params

  const supabaseArticle = await trySupabaseBySlug(slug)
  if (supabaseArticle) {
    return NextResponse.json({ article: supabaseArticle })
  }

  const all = blogArticles
  const article = all.find((a: any) => a.slug === slug)
  if (!article) return NextResponse.json({ error: "مقاله یافت نشد" }, { status: 404 })
  return NextResponse.json({ article })
}

export async function PUT(request: Request, { params }: Params) {
  const { slug } = await params
  try {
    const body = await request.json()
    const updates: Record<string, unknown> = {
      ...(body.title !== undefined && { title: String(body.title).trim() }),
      ...(body.excerpt !== undefined && { excerpt: String(body.excerpt).trim() }),
      ...(body.content !== undefined && { content: String(body.content).trim() }),
      ...(body.category !== undefined && { category: String(body.category).trim() }),
      ...(body.author !== undefined && { author: String(body.author).trim() }),
      ...(body.authorRole !== undefined && { author_role: String(body.authorRole).trim() }),
      ...(body.readTime !== undefined && { read_time: Number(body.readTime) }),
      ...(body.icon !== undefined && { icon: body.icon }),
      ...(body.color !== undefined && { color: body.color }),
      ...(body.tags !== undefined && { tags: body.tags }),
      ...(body.isEducational !== undefined && { is_educational: !!body.isEducational }),
      ...(body.isDownloadable !== undefined && { is_downloadable: !!body.isDownloadable }),
      ...(body.images !== undefined && { images: body.images }),
      ...(body.slug !== undefined && { slug: String(body.slug).trim() }),
    }

    const supabaseResult = await trySupabaseUpdate(slug, updates)
    if (supabaseResult) {
      return NextResponse.json({ article: supabaseResult })
    }

    const idx = blogArticles.findIndex((a: any) => a.slug === slug)
    if (idx >= 0) {
      blogArticles[idx] = { ...blogArticles[idx], ...updates }
      return NextResponse.json({ article: blogArticles[idx] })
    }

    return NextResponse.json({ error: "مقاله یافت نشد" }, { status: 404 })
  } catch {
    return NextResponse.json({ error: "خطا در به‌روزرسانی" }, { status: 500 })
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const { slug } = await params

  const deleted = await trySupabaseDelete(slug)
  if (deleted) {
    return NextResponse.json({ success: true })
  }

  const idx = blogArticles.findIndex((a: any) => a.slug === slug)
  if (idx >= 0) blogArticles.splice(idx, 1)
  return NextResponse.json({ success: true })
}
