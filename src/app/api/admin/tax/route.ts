import { NextResponse } from "next/server"
import {
  listTaxRules,
  createTaxRule,
  updateTaxRule,
  deleteTaxRule,
} from "@/lib/services/taxService"

export async function GET() {
  return NextResponse.json({ taxRules: listTaxRules() })
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const taxRule = createTaxRule(body)
    return NextResponse.json({ taxRule }, { status: 201 })
  } catch {
    return NextResponse.json({ error: "خطا در ایجاد نرخ مالیات" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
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
