import { createAdminClient } from "@/lib/supabase/admin"
import { blogArticles, type BlogArticle } from "@/data/blog"

type BlogRecord = BlogArticle | Record<string, unknown>

async function trySupabaseList(category?: string | null): Promise<BlogRecord[] | null> {
  try {
    const supabase = createAdminClient()
    if (!supabase) return null
    let query = supabase.from("blogs").select("*").order("created_at", { ascending: false })
    if (category && category !== "all") {
      query = query.eq("category", category)
    }
    const { data, error } = await query
    if (error || !data || data.length === 0) return null
    return data
  } catch {
    return null
  }
}

async function trySupabaseSingle(slug: string): Promise<BlogRecord | null> {
  try {
    const supabase = createAdminClient()
    if (!supabase) return null
    const { data, error } = await supabase.from("blogs").select("*").eq("slug", slug).single()
    if (error || !data) return null
    return data
  } catch {
    return null
  }
}

async function trySupabaseCreate(article: Record<string, unknown>): Promise<BlogRecord | null> {
  try {
    const supabase = createAdminClient()
    if (!supabase) return null
    const { data, error } = await supabase.from("blogs").insert([article]).select().single()
    if (error || !data) return null
    return data
  } catch {
    return null
  }
}

export async function getBlogPosts(category?: string | null): Promise<BlogRecord[]> {
  const fromSupabase = await trySupabaseList(category)
  if (fromSupabase) return fromSupabase

  let items: BlogArticle[] = blogArticles
  if (category && category !== "all") {
    items = items.filter((a) => a.category === category)
  }
  return items
}

export async function getBlogPostBySlug(slug: string): Promise<BlogRecord | null> {
  const fromSupabase = await trySupabaseSingle(slug)
  if (fromSupabase) return fromSupabase
  return blogArticles.find((a) => a.slug === slug) ?? null
}

export async function getEducationalPosts(): Promise<BlogRecord[]> {
  const fromSupabase = await trySupabaseList()
  if (fromSupabase) {
    return fromSupabase.filter((a) => (a as Record<string, unknown>).is_educational === true)
  }
  return blogArticles.filter((a) => a.isEducational)
}

export function normalizeBlogInput(body: Record<string, unknown>): Record<string, unknown> {
  return {
    id: `blog-${Date.now()}`,
    slug: body.slug || `article-${Date.now()}`,
    title: String(body.title || "").trim(),
    excerpt: String(body.excerpt || "").trim(),
    content: String(body.content || "").trim(),
    category: String(body.category || "عمومی"),
    author: String(body.author || "ادمین"),
    author_role: String(body.authorRole || "نویسنده"),
    date: body.date || new Date().toLocaleDateString("fa-IR"),
    read_time: Number(body.readTime) || 5,
    icon: body.icon || "FileText",
    color: body.color || "from-primary to-violet-600",
    tags: Array.isArray(body.tags) ? body.tags : [],
    is_educational: !!body.isEducational,
    is_downloadable: !!body.isDownloadable,
    images: Array.isArray(body.images) ? body.images : [],
  }
}

export async function createBlogPost(body: Record<string, unknown>): Promise<BlogRecord> {
  const article = normalizeBlogInput(body)
  const fromSupabase = await trySupabaseCreate(article)
  return fromSupabase ?? article
}
