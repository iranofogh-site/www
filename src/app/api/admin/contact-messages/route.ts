import { NextResponse } from "next/server"
import { writeFile, readFile } from "fs/promises"
import path from "path"
import { requireAdminAuth } from "@/lib/admin-auth"

const DATA_FILE = path.join(process.cwd(), "data", "contact-messages.json")

interface ContactMessage {
  id: string
  name: string
  email: string
  phone: string
  message: string
  createdAt: string
  read: boolean
  reply?: string
  repliedAt?: string
}

async function readMessages(): Promise<ContactMessage[]> {
  try {
    const data = await readFile(DATA_FILE, "utf-8")
    return JSON.parse(data)
  } catch {
    return []
  }
}

async function writeMessages(messages: ContactMessage[]) {
  await writeFile(DATA_FILE, JSON.stringify(messages, null, 2))
}

// GET: List contact messages
export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const { searchParams } = new URL(request.url)
    const filter = searchParams.get("filter") // "read", "unread", "all"
    const messages = await readMessages()

    let filtered = messages
    if (filter === "read") filtered = messages.filter((m) => m.read)
    else if (filter === "unread") filtered = messages.filter((m) => !m.read)

    return NextResponse.json({ messages: filtered, total: messages.length, unread: messages.filter((m) => !m.read).length })
  } catch (error) {
    console.error("[contact-messages GET]", error)
    return NextResponse.json({ error: "خطا در دریافت پیام‌ها" }, { status: 500 })
  }
}

// PATCH: Mark as read or update
export async function PATCH(request: Request) {
  const adminAuth = requireAdminAuth(request, "content.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const body = await request.json()
    const { id, read, reply } = body
    if (!id) {
      return NextResponse.json({ error: "شناسه پیام الزامی است" }, { status: 400 })
    }

    const messages = await readMessages()
    const index = messages.findIndex((m) => m.id === id)
    if (index === -1) {
      return NextResponse.json({ error: "پیام یافت نشد" }, { status: 404 })
    }

    if (read !== undefined) messages[index].read = read
    if (reply !== undefined) {
      messages[index].reply = reply
      messages[index].repliedAt = new Date().toISOString()
      messages[index].read = true
    }
    await writeMessages(messages)

    return NextResponse.json({ message: messages[index], success: true })
  } catch (error) {
    console.error("[contact-messages PATCH]", error)
    return NextResponse.json({ error: "خطا در بروزرسانی" }, { status: 500 })
  }
}

// DELETE: Delete a message
export async function DELETE(request: Request) {
  const adminAuth = requireAdminAuth(request, "content.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const { id } = await request.json()
    if (!id) {
      return NextResponse.json({ error: "شناسه پیام الزامی است" }, { status: 400 })
    }

    const messages = await readMessages()
    const filtered = messages.filter((m) => m.id !== id)
    if (filtered.length === messages.length) {
      return NextResponse.json({ error: "پیام یافت نشد" }, { status: 404 })
    }

    await writeMessages(filtered)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[contact-messages DELETE]", error)
    return NextResponse.json({ error: "خطا در حذف پیام" }, { status: 500 })
  }
}
