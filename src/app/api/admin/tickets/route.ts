import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { requireAdminAuth } from "@/lib/admin-auth"

export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (id) {
      const ticket = await db.ticket.findUnique({
        where: { id },
        include: {
          user: { select: { id: true, name: true, email: true, avatar: true } },
          replies: {
            include: {
              admin: { select: { id: true, name: true } },
              user: { select: { id: true, name: true, email: true, avatar: true } },
            },
            orderBy: { createdAt: "asc" },
          },
        },
      })
      if (!ticket) return NextResponse.json({ error: "تیکت یافت نشد" }, { status: 404 })

      return NextResponse.json({
        ticket: {
          id: ticket.id,
          subject: ticket.subject,
          status: ticket.status,
          priority: ticket.priority,
          department: ticket.department || "",
          createdAt: ticket.createdAt.toISOString(),
          updatedAt: ticket.updatedAt.toISOString(),
          user: ticket.user,
          messages: [
            // First message is the initial ticket message
            {
              id: `msg-${ticket.id}-0`,
              content: ticket.message,
              createdAt: ticket.createdAt.toISOString(),
              authorId: ticket.userId,
              authorName: ticket.user?.name || "کاربر",
              isAdmin: false,
              attachments: ticket.files ? JSON.parse(ticket.files) : [],
            },
            // Then replies
            ...ticket.replies.map((r) => ({
              id: r.id,
              content: r.message,
              createdAt: r.createdAt.toISOString(),
              authorId: r.adminId || r.userId || "",
              authorName: r.admin?.name || r.user?.name || "کاربر",
              isAdmin: !!r.adminId,
              attachments: r.files ? JSON.parse(r.files) : [],
            })),
          ],
        },
      })
    }

    const tickets = await db.ticket.findMany({
      include: {
        user: { select: { id: true, name: true, email: true, avatar: true } },
        _count: { select: { replies: true } },
      },
      orderBy: { updatedAt: "desc" },
      take: 100,
    })

    return NextResponse.json({
      tickets: tickets.map((t) => ({
        id: t.id,
        subject: t.subject,
        status: t.status,
        priority: t.priority,
        department: t.department || "",
        createdAt: t.createdAt.toISOString(),
        updatedAt: t.updatedAt.toISOString(),
        user: t.user,
        messageCount: t._count.replies + 1,
        unreadCount: 0,
      })),
    })
  } catch (error) {
    console.error("[admin/tickets GET]", error)
    return NextResponse.json({ tickets: [] })
  }
}

export async function PUT(request: Request) {
  const adminAuth = requireAdminAuth(request, "orders.status")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const body = await request.json()
    const { id, status, priority } = body
    if (!id) return NextResponse.json({ error: "شناسه الزامی است" }, { status: 400 })

    const data: Record<string, string> = {}
    if (status) data.status = status
    if (priority) data.priority = priority

    await db.ticket.update({ where: { id }, data })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[admin/tickets PUT]", error)
    return NextResponse.json({ error: "خطا در بروزرسانی" }, { status: 500 })
  }
}
