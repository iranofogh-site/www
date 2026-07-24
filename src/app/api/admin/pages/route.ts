import { NextRequest, NextResponse } from "next/server"
import { createPage, listPages } from "@/lib/pages"
import { requireAdminAuth } from "@/lib/admin-auth"

export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  return NextResponse.json({ pages: listPages() })
}

export async function POST(req: NextRequest) {
  const adminAuth = requireAdminAuth(req, "content.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  const body = await req.json().catch(() => ({}))
  const result = createPage(body)
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 })
  }
  return NextResponse.json({ page: result.page }, { status: 201 })
}
