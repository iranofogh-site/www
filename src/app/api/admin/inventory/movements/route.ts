import { NextResponse } from "next/server"
import {
  recordMovement,
  listMovements,
  type MovementType,
} from "@/lib/inventory"
import { requireAdminAuth } from "@/lib/admin-auth"

const VALID_TYPES: MovementType[] = ["in", "out", "return", "waste", "adjust"]

export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const { searchParams } = new URL(request.url)
    const productId = searchParams.get("productId") || undefined
    const type = searchParams.get("type") as MovementType | null
    const from = searchParams.get("from") || undefined
    const to = searchParams.get("to") || undefined
    const limit = searchParams.get("limit") ? Number(searchParams.get("limit")) : undefined
    const offset = searchParams.get("offset") ? Number(searchParams.get("offset")) : undefined

    const { movements, error } = await listMovements({
      productId,
      type: type && VALID_TYPES.includes(type) ? type : undefined,
      from,
      to,
      limit,
      offset,
    })

    if (error) return NextResponse.json({ error }, { status: 500 })
    return NextResponse.json({ movements })
  } catch (error) {
    console.error("[inventory/movements GET]", error)
    return NextResponse.json({ error: "خطا در دریافت گردش کالا" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const adminAuth = requireAdminAuth(request, "products.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const body = await request.json()
    const { productId, type, quantity, newStock, reference, note } = body

    if (!productId || typeof productId !== "string") {
      return NextResponse.json({ error: "شناسه محصول الزامی است" }, { status: 400 })
    }
    if (!type || !VALID_TYPES.includes(type)) {
      return NextResponse.json(
        { error: "نوع حرکت معتبر نیست (in, out, return, waste, adjust)" },
        { status: 400 },
      )
    }

    if (type === "adjust") {
      if (newStock === undefined || newStock === null || Number.isNaN(Number(newStock))) {
        return NextResponse.json({ error: "برای تعدیل، موجودی جدید الزامی است" }, { status: 400 })
      }
    } else {
      if (!quantity || Number(quantity) <= 0) {
        return NextResponse.json({ error: "مقدار باید بزرگتر از صفر باشد" }, { status: 400 })
      }
    }

    const { movement, balance, error } = await recordMovement({
      productId,
      type,
      quantity: quantity ? Number(quantity) : undefined,
      newStock: newStock !== undefined ? Number(newStock) : undefined,
      reference: reference ?? null,
      note: note ?? null,
    })

    if (error) return NextResponse.json({ error }, { status: 400 })
    return NextResponse.json({ movement, balance }, { status: 201 })
  } catch (error) {
    console.error("[inventory/movements POST]", error)
    return NextResponse.json({ error: "خطا در ثبت گردش کالا" }, { status: 500 })
  }
}
