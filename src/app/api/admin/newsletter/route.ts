import { NextResponse } from "next/server"
import { writeFile, readFile } from "fs/promises"
import path from "path"
import { requireAdminAuth } from "@/lib/admin-auth"

const DATA_FILE = path.join(process.cwd(), "data", "newsletter-subscribers.json")

interface Subscriber {
  id: string
  email: string
  name: string
  subscribedAt: string
  status: "active" | "unsubscribed"
  unsubscribedAt?: string
}

async function readSubs(): Promise<Subscriber[]> {
  try {
    const data = await readFile(DATA_FILE, "utf-8")
    return JSON.parse(data)
  } catch {
    return []
  }
}

async function writeSubs(subs: Subscriber[]) {
  await writeFile(DATA_FILE, JSON.stringify(subs, null, 2))
}

export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const subs = await readSubs()
    const active = subs.filter((s) => s.status === "active")
    return NextResponse.json({ subscribers: subs, total: subs.length, activeCount: active.length })
  } catch {
    return NextResponse.json({ error: "خطا در دریافت لیست" }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  const adminAuth = requireAdminAuth(request, "content.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const { id, status } = await request.json()
    if (!id || !status) {
      return NextResponse.json({ error: "شناسه و وضعیت الزامی است" }, { status: 400 })
    }
    const subs = await readSubs()
    const index = subs.findIndex((s) => s.id === id)
    if (index === -1) return NextResponse.json({ error: "کاربر یافت نشد" }, { status: 404 })
    subs[index].status = status
    if (status === "unsubscribed") subs[index].unsubscribedAt = new Date().toISOString()
    await writeSubs(subs)
    return NextResponse.json({ subscriber: subs[index], success: true })
  } catch {
    return NextResponse.json({ error: "خطا در بروزرسانی" }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  const adminAuth = requireAdminAuth(request, "content.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const { id } = await request.json()
    if (!id) return NextResponse.json({ error: "شناسه الزامی است" }, { status: 400 })
    const subs = await readSubs()
    const filtered = subs.filter((s) => s.id !== id)
    if (filtered.length === subs.length) return NextResponse.json({ error: "کاربر یافت نشد" }, { status: 404 })
    await writeSubs(filtered)
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "خطا در حذف" }, { status: 500 })
  }
}
