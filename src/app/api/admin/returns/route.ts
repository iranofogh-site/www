import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { requireAdminAuth } from "@/lib/admin-auth"

export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const returns = await db.returnRequest.findMany({
      include: { order: { include: { items: true } }, user: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: "desc" },
    })
    return NextResponse.json({ returns })
  } catch {
    return NextResponse.json({ returns: [] })
  }
}

export async function PUT(request: Request) {
  const adminAuth = requireAdminAuth(request, "orders.status")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const body = await request.json()
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")
    if (!id) return NextResponse.json({ error: "شناسه الزامی است" }, { status: 400 })

    const updated = await db.returnRequest.update({
      where: { id },
      data: {
        status: body.status,
        refundAmount: body.refundAmount ? Number(body.refundAmount) : undefined,
        description: body.description,
      },
    })
    return NextResponse.json({ returnRequest: updated })
  } catch {
    return NextResponse.json({ error: "خطا در بروزرسانی" }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  const adminAuth = requireAdminAuth(request, "orders.status")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")
    if (!id) return NextResponse.json({ error: "شناسه الزامی است" }, { status: 400 })
    await db.returnRequest.delete({ where: { id } })
    return NextResponse.json({ message: "حذف شد" })
  } catch {
    return NextResponse.json({ error: "خطا در حذف" }, { status: 500 })
  }
}
