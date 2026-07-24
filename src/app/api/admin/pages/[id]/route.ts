import { NextResponse } from "next/server"
import { updatePage, deletePage, getPageById } from "@/lib/pages"
import { requireAdminAuth } from "@/lib/admin-auth"

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  const id = decodeURIComponent(params.id)
  const page = getPageById(id)
  if (!page) return NextResponse.json({ error: "صفحه یافت نشد" }, { status: 404 })
  return NextResponse.json({ page })
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const adminAuth = requireAdminAuth(request, "content.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  const id = decodeURIComponent(params.id)
  try {
    const body = await request.json()
    const result = updatePage(id, body)
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 })
    return NextResponse.json({ page: result.page })
  } catch {
    return NextResponse.json({ error: "خطا در ویرایش صفحه" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const adminAuth = requireAdminAuth(request, "content.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  const id = decodeURIComponent(params.id)
  const success = deletePage(id)
  if (!success) return NextResponse.json({ error: "صفحه یافت نشد" }, { status: 404 })
  return NextResponse.json({ success: true })
}
