import { NextResponse } from "next/server"
import { writeFile, readFile } from "fs/promises"
import { existsSync } from "fs"
import path from "path"
import { db } from "@/lib/db"

const DATA_FILE = path.join(process.cwd(), "data", "contact-messages.json")

interface ContactMessage {
  id: string
  name: string
  email: string
  phone: string
  subject?: string
  message: string
  createdAt: string
  read: boolean
  reply?: string
  repliedAt?: string
}

async function ensureFile() {
  if (!existsSync(DATA_FILE)) {
    await writeFile(DATA_FILE, "[]", "utf-8")
  }
}

async function readMessages(): Promise<ContactMessage[]> {
  await ensureFile()
  const data = await readFile(DATA_FILE, "utf-8")
  try {
    return JSON.parse(data)
  } catch {
    return []
  }
}

async function writeMessages(messages: ContactMessage[]) {
  await writeFile(DATA_FILE, JSON.stringify(messages, null, 2))
}

export async function POST(request: Request) {
  try {
    await ensureFile()
    const body = await request.json()
    const { name, email, phone, subject, message } = body

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "نام، ایمیل و پیام الزامی است" },
        { status: 400 }
      )
    }

    const newMessage: ContactMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
      name,
      email,
      phone: phone || "",
      subject: subject || "",
      message,
      createdAt: new Date().toISOString(),
      read: false,
    }

    // 1) Persist to DB (preferred) — best-effort, never blocks admin JSON flow.
    try {
      await db.contactMessage.create({
        data: {
          name,
          email: email || null,
          phone: phone || null,
          subject: subject || null,
          message,
        },
      })
    } catch (dbErr) {
      console.warn("[contact POST] DB save skipped:", dbErr)
    }

    // 2) Persist to JSON (authoritative source the admin panel reads).
    const messages = await readMessages()
    messages.unshift(newMessage)
    await writeMessages(messages)

    return NextResponse.json({
      success: true,
      message: "پیام شما با موفقیت ارسال شد. با شما تماس خواهیم گرفت.",
    })
  } catch (error) {
    console.error("[contact POST]", error)
    return NextResponse.json(
      { error: "خطا در ارسال پیام" },
      { status: 500 }
    )
  }
}
