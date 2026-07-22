import { NextResponse } from "next/server"
import { blogArticles } from "@/data/blog"
import { createBlogPost, getBlogPosts } from "@/lib/services/blogService"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get("category")
    const articles = await getBlogPosts(category)
    return NextResponse.json({ articles })
  } catch {
    return NextResponse.json({ articles: blogArticles }, { status: 200 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const article = await createBlogPost(body)
    return NextResponse.json({ article })
  } catch {
    return NextResponse.json({ error: "خطا در ایجاد مقاله" }, { status: 500 })
  }
}
