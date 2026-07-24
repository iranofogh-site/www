import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { requireAdminAuth } from "@/lib/admin-auth"

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const adminAuth = requireAdminAuth(request, "orders.status")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const { id } = await params
    const body = await request.json()
    const { content } = body

    if (!content?.trim()) {
      return NextResponse.json({ error: "متن پاسخ الزامی است" }, { status: 400 })
    }

    // Find the first admin to use as sender
    const admin = await db.admin.findFirst({ orderBy: { createdAt: "asc" } })

    const reply = await db.ticketReply.create({
      data: {
        ticketId: id,
        adminId: admin?.id || "admin",
        message: content.trim(),
        userId: undefined,
      },
    })

    // Update ticket status to answered if it was open/in_progress
    const ticket = await db.ticket.findUnique({ where: { id }, select: { status: true } })
    if (ticket && (ticket.status === "open" || ticket.status === "in_progress")) {
      await db.ticket.update({ where: { id }, data: { status: "answered" } })
    }

    return NextResponse.json({ reply }, { status: 201 })
  } catch (error) {
    console.error("[admin/tickets/messages POST]", error)
    return NextResponse.json({ error: "خطا در ارسال پاسخ" }, { status: 500 })
  }
}
