import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { requireAdminAuth } from "@/lib/admin-auth"

export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const tags = await db.tag.findMany({ orderBy: { name: "asc" } })
    return NextResponse.json({
      tags: tags.map((t) => ({
        id: t.id,
        name: t.name,
        slug: t.slug,
        type: "general",
        postCount: 0,
        createdAt: t.createdAt.toISOString(),
      })),
    })
  } catch (error) {
    console.error("[admin/tags GET]", error)
    return NextResponse.json({ tags: [] })
  }
}

export async function POST(request: Request) {
  const adminAuth = requireAdminAuth(request, "products.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const body = await request.json()
    const { name, slug } = body
    if (!name?.trim()) {
      return NextResponse.json({ error: "نام برچسب الزامی است" }, { status: 400 })
    }

    const finalSlug = slug || name.replace(/\s+/g, "-").toLowerCase()
    const existing = await db.tag.findUnique({ where: { slug: finalSlug } })
    if (existing) {
      return NextResponse.json({ error: "این برچسب قبلاً ثبت شده است" }, { status: 400 })
    }

    const tag = await db.tag.create({
      data: { name: name.trim(), slug: finalSlug },
    })
    return NextResponse.json({
      tag: { id: tag.id, name: tag.name, slug: tag.slug, type: "general", postCount: 0, createdAt: tag.createdAt.toISOString() },
    }, { status: 201 })
  } catch (error) {
    console.error("[admin/tags POST]", error)
    return NextResponse.json({ error: "خطا در ایجاد برچسب" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  const adminAuth = requireAdminAuth(request, "products.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const body = await request.json()
    const { id, name, slug } = body
    if (!id) return NextResponse.json({ error: "شناسه الزامی است" }, { status: 400 })

    const data: Record<string, string> = {}
    if (name) data.name = name.trim()
    if (slug) data.slug = slug
    await db.tag.update({ where: { id }, data })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[admin/tags PUT]", error)
    return NextResponse.json({ error: "خطا در ویرایش" }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  const adminAuth = requireAdminAuth(request, "products.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")
    if (!id) return NextResponse.json({ error: "شناسه الزامی است" }, { status: 400 })

    await db.tag.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[admin/tags DELETE]", error)
    return NextResponse.json({ error: "خطا در حذف" }, { status: 500 })
  }
}
