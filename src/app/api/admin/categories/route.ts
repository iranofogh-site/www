import { NextResponse } from "next/server"
import {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "@/lib/services/categoryService"
import { requireAdminAuth } from "@/lib/admin-auth"

export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const categories = await listCategories()
    return NextResponse.json({ categories })
  } catch (error) {
    console.error("[admin/categories GET]", error)
    return NextResponse.json({ categories: [] })
  }
}

export async function POST(request: Request) {
  const adminAuth = requireAdminAuth(request, "products.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const body = await request.json()
    const result = await createCategory(body)
    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 400 })
    }
    return NextResponse.json({ category: result.category }, { status: 201 })
  } catch (error) {
    console.error("[admin/categories POST]", error)
    return NextResponse.json({ error: "خطا در ایجاد دسته‌بندی" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  const adminAuth = requireAdminAuth(request, "products.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const body = await request.json()
    if (!body.id) {
      return NextResponse.json({ error: "شناسه الزامی است" }, { status: 400 })
    }
    await updateCategory(body)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[admin/categories PUT]", error)
    return NextResponse.json({ error: "خطا در ویرایش" }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  const adminAuth = requireAdminAuth(request, "products.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")
    const type = searchParams.get("type") || "product"
    if (!id) {
      return NextResponse.json({ error: "شناسه الزامی است" }, { status: 400 })
    }
    await deleteCategory(id, type)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[admin/categories DELETE]", error)
    return NextResponse.json({ error: "خطا در حذف" }, { status: 500 })
  }
}
