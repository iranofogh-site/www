import { NextRequest, NextResponse } from "next/server"
import { createPage, listPages } from "@/lib/pages"

export async function GET() {
  return NextResponse.json({ pages: listPages() })
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}))
  const result = createPage(body)
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 })
  }
  return NextResponse.json({ page: result.page }, { status: 201 })
}
