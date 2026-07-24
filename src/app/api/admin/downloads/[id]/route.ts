import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { blogArticles } from "@/data/blog"
import type { BlogArticle } from "@/data/blog"
import { requireAdminAuth } from "@/lib/admin-auth"

function toDownload(article: Record<string, unknown>) {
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

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  const id = decodeURIComponent(params.id)
  const local = blogArticles.find((a: BlogArticle) => a.id === id || a.slug === id)
  if (local) return NextResponse.json({ download: toDownload(local as any) })

  const supabase = createAdminClient()
  if (supabase) {
    const { data, error } = await supabase.from("blogs").select("*").eq("id", id).maybeSingle()
    if (!error && data) return NextResponse.json({ download: toDownload(data) })
  }
  return NextResponse.json({ error: "فایل دانلودی یافت نشد" }, { status: 404 })
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const adminAuth = requireAdminAuth(request, "content.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  const id = decodeURIComponent(params.id)
  try {
    const body = await request.json()
    const supabase = createAdminClient()
    if (supabase) {
      const { data, error } = await supabase.from("blogs").update({
        title: body.title,
        excerpt: body.description ?? body.excerpt,
        file_url: body.fileUrl,
        file_size: body.fileSize,
        file_type: body.fileType,
        read_time: Number(body.downloadCount) || 0,
      }).eq("id", id).select("*").maybeSingle()
      if (!error && data) return NextResponse.json({ download: toDownload(data) })
    }
    return NextResponse.json({ error: "خطا در ویرایش فایل" }, { status: 500 })
  } catch {
    return NextResponse.json({ error: "خطا در ویرایش فایل" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const adminAuth = requireAdminAuth(request, "content.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  const id = decodeURIComponent(params.id)
  try {
    const supabase = createAdminClient()
    if (supabase) {
      const { error } = await supabase.from("blogs").delete().eq("id", id)
      if (!error) return NextResponse.json({ success: true })
    }
    return NextResponse.json({ error: "فایل دانلودی یافت نشد" }, { status: 404 })
  } catch {
    return NextResponse.json({ error: "خطا در حذف فایل" }, { status: 500 })
  }
}
