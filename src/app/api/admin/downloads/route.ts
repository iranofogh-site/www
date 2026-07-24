import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { blogArticles } from "@/data/blog"
import type { BlogArticle } from "@/data/blog"
import { requireAdminAuth } from "@/lib/admin-auth"

async function trySupabaseList() {
  const supabase = createAdminClient()
  if (!supabase) return null
  const { data, error } = await supabase.from("blogs").select("*").eq("is_downloadable", true).order("created_at", { ascending: false })
  if (error || !data || data.length === 0) return null
  return data
}

async function trySupabaseCreate(article: Record<string, unknown>) {
  const supabase = createAdminClient()
  if (!supabase) return null
  const { data, error } = await supabase.from("blogs").insert([article]).select().single()
  if (error || !data) return null
  return data
}

function mapToDownload(article: Record<string, unknown>) {
  return {
    id: (article.id as string) || (article.slug as string),
    title: article.title as string,
    description: article.excerpt as string,
    fileUrl: (article.fileUrl as string) || "#",
    fileSize: (article.fileSize as string) || "",
    fileType: (article.fileType as string) || "PDF",
    icon: (article.icon as string) || "FileText",
    color: (article.color as string) || "from-primary to-violet-600",
    downloadCount: String(article.readTime || article.downloadCount || 0),
    slug: article.slug as string,
  }
}

export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const supabaseItems = await trySupabaseList()
    if (supabaseItems) {
      const downloads = supabaseItems.map(mapToDownload)
      return NextResponse.json({ downloads })
    }

    const downloads = blogArticles
      .filter((a) => a.isDownloadable)
      .map((article) => mapToDownload(article as any))
    return NextResponse.json({ downloads })
  } catch {
    return NextResponse.json({ downloads: [] }, { status: 200 })
  }
}

export async function POST(request: Request) {
  const adminAuth = requireAdminAuth(request, "content.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const body = await request.json()

    if (!body.title || String(body.title).trim() === "") {
      return NextResponse.json({ error: "عنوان فایل الزامی است" }, { status: 400 })
    }

    const article = {
      id: `dl-${Date.now()}`,
      slug: body.slug || `dl-${Date.now()}`,
      title: String(body.title).trim(),
      excerpt: String(body.description || body.title).trim(),
      content: String(body.description || body.title).trim(),
      category: "دانلود",
      author: "ادمین",
      author_role: "مدیر سایت",
      date: body.date || new Date().toLocaleDateString("fa-IR"),
      read_time: Number(body.downloadCount) || 0,
      icon: body.icon || "FileText",
      color: body.color || "from-primary to-violet-600",
      tags: ["دانلود"],
      is_educational: false,
      is_downloadable: true,
      images: [],
      file_url: body.fileUrl || "#",
      file_size: body.fileSize || "",
      file_type: body.fileType || "PDF",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    const supabaseResult = await trySupabaseCreate(article)
    if (supabaseResult) {
      return NextResponse.json({ download: mapToDownload(supabaseResult) }, { status: 201 })
    }

    return NextResponse.json({ download: mapToDownload(article) }, { status: 201 })
  } catch {
    return NextResponse.json({ error: "خطا در ایجاد فایل" }, { status: 500 })
  }
}
