import { NextResponse } from "next/server"
import {
  listTaxRules,
  createTaxRule,
  updateTaxRule,
  deleteTaxRule,
} from "@/lib/services/taxService"
import { requireAdminAuth } from "@/lib/admin-auth"

export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  return NextResponse.json({ taxRules: listTaxRules() })
}

export async function POST(request: Request) {
  const adminAuth = requireAdminAuth(request, "settings.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const body = await request.json()
    const taxRule = createTaxRule(body)
    return NextResponse.json({ taxRule }, { status: 201 })
  } catch {
    return NextResponse.json({ error: "خطا در ایجاد نرخ مالیات" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  const adminAuth = requireAdminAuth(request, "settings.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")
    if (!id) {
      return NextResponse.json({ error: "شناسه الزامی است" }, { status: 400 })
    }
    const body = await request.json()
    updateTaxRule(id, body)
    return NextResponse.json({ message: "بروزرسانی شد" })
  } catch {
    return NextResponse.json({ error: "خطا" }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  const adminAuth = requireAdminAuth(request, "settings.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")
    if (!id) {
      return NextResponse.json({ error: "شناسه الزامی است" }, { status: 400 })
    }
    deleteTaxRule(id)
    return NextResponse.json({ message: "حذف شد" })
  } catch {
    return NextResponse.json({ error: "خطا" }, { status: 500 })
  }
}
