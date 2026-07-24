import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { blogArticles } from "@/data/blog"
import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"
import * as XLSX from "xlsx"
import { requireAdminAuth } from "@/lib/admin-auth"

export const runtime = "nodejs"

function parseList(value: unknown): string[] {
  if (value === undefined || value === null || String(value).trim() === "") return []
  return String(value)
    .split(/[،,|]/)
    .map((s) => s.trim())
    .filter(Boolean)
}

function slugify(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, 60) || `article-${Date.now()}`
  )
}

export async function POST(request: Request) {
  const adminAuth = requireAdminAuth(request, "content.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const formData = await request.formData()
    const file = formData.get("file") as File | null
    if (!file) {
      return NextResponse.json({ error: "فایل اکسل ارسال نشده است" }, { status: 400 })
    }

    const buf = Buffer.from(await file.arrayBuffer())
    const wb = XLSX.read(buf, { type: "buffer" })
    const sheetName = wb.SheetNames[0]
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[sheetName], {
      defval: "",
      raw: false,
    })

    if (rows.length === 0) {
      return NextResponse.json({ error: "فایل اکسل خالی است" }, { status: 400 })
    }

    const created: string[] = []
    const errors: { row: number; message: string }[] = []
    const supabase = createAdminClient()
    const __dirname = path.dirname(fileURLToPath(import.meta.url))
    const blogPath = path.resolve(__dirname, "../../../../data/blog.ts")

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i]
      const title = String(r["عنوان"] ?? r["title"] ?? "").trim()
      const category = String(r["دسته‌بندی"] ?? r["category"] ?? "").trim()
      if (!title || !category) {
        errors.push({ row: i + 2, message: "عنوان و دسته‌بندی الزامی هستند" })
        continue
      }

      const article = {
        id: `blog-${Date.now()}-${i}`,
        slug: slugify(title + "-" + i),
        title,
        excerpt: String(r["خلاصه"] ?? r["excerpt"] ?? "").trim(),
        content: String(r["متن کامل"] ?? r["content"] ?? "").trim(),
        category,
        author: String(r["نویسنده"] ?? r["author"] ?? "ادمین").trim(),
        authorRole: String(r["سمت نویسنده"] ?? r["authorRole"] ?? "").trim(),
        date: String(r["تاریخ"] ?? r["date"] ?? new Date().toLocaleDateString("fa-IR")).trim(),
        readTime: Number(String(r["زمان مطالعه"] ?? r["readTime"] ?? "5").replace(/[^0-9.]/g, "")) || 5,
        icon: String(r["آیکون"] ?? r["icon"] ?? "FileText").trim() || "FileText",
        color: String(r["رنگ"] ?? r["color"] ?? "from-primary to-violet-600").trim() || "from-primary to-violet-600",
        tags: parseList(r["تگ‌ها"] ?? r["tags"]),
        isEducational: String(r["آموزشی"] ?? r["isEducational"] ?? "")
          .trim()
          .includes("بله"),
        isDownloadable: String(r["قابل دانلود"] ?? r["isDownloadable"] ?? "")
          .trim()
          .includes("بله"),
        images: parseList(r["تصاویر"] ?? r["images"]),
      }

      try {
        let saved = false
        if (supabase) {
          const { error } = await supabase.from("blogs").insert([
            {
              slug: article.slug,
              title: article.title,
              excerpt: article.excerpt,
              content: article.content,
              category: article.category,
              author: article.author,
              author_role: article.authorRole,
              date: article.date,
              read_time: article.readTime,
              icon: article.icon,
              color: article.color,
              tags: article.tags,
              is_educational: article.isEducational,
              is_downloadable: article.isDownloadable,
              images: article.images,
            },
          ])
          if (!error) saved = true
        }

        // همیشه به فایل هم اضافه می‌کنیم (ذخیره واقعی)
        if (fs.existsSync(blogPath)) {
          let content = fs.readFileSync(blogPath, "utf-8")
          const arrayStart = content.indexOf("blogArticles: BlogArticle[] = [")
          const afterArray = content.slice(arrayStart)
          const arrayEnd = afterArray.indexOf("\n]")
          if (arrayStart >= 0 && arrayEnd >= 0) {
            const newBlock = `\n  {\n    id: "${article.id}",\n    slug: "${article.slug}",\n    title: ${JSON.stringify(article.title)},\n    excerpt: ${JSON.stringify(article.excerpt)},\n    content: ${JSON.stringify(article.content)},\n    category: ${JSON.stringify(article.category)},\n    author: ${JSON.stringify(article.author)},\n    authorRole: ${JSON.stringify(article.authorRole)},\n    date: ${JSON.stringify(article.date)},\n    readTime: ${article.readTime},\n    icon: ${JSON.stringify(article.icon)},\n    color: ${JSON.stringify(article.color)},\n    tags: ${JSON.stringify(article.tags)},\n    isEducational: ${article.isEducational},\n    isDownloadable: ${article.isDownloadable},\n    images: ${JSON.stringify(article.images)},\n  },`
            const newArray = afterArray.slice(0, arrayEnd) + newBlock + afterArray.slice(arrayEnd)
            content = content.slice(0, arrayStart) + newArray
            fs.writeFileSync(blogPath, content, "utf-8")
            saved = true
          }
        }

        if (saved) created.push(title)
        else errors.push({ row: i + 2, message: "ذخیره انجام نشد" })
      } catch (e) {
        errors.push({ row: i + 2, message: e instanceof Error ? e.message : "خطای ناشناخته" })
      }
    }

    return NextResponse.json({
      success: true,
      created: created.length,
      failed: errors.length,
      errors,
    })
  } catch (error) {
    console.error("[admin/blog/import] error", error)
    return NextResponse.json({ error: "خطا در پردازش فایل اکسل" }, { status: 500 })
  }
}
