import { NextResponse } from "next/server"
import fs from "fs"
import path from "path"
import crypto from "crypto"

const DATA_DIR = path.join(process.cwd(), "data")
const TICKETS_FILE = path.join(DATA_DIR, "tickets.json")

interface Ticket {
  id: string
  phone: string
  subject: string
  message: string
  status: "open" | "pending" | "closed"
  createdAt: string
}

function ensureFile() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
  if (!fs.existsSync(TICKETS_FILE)) {
    fs.writeFileSync(TICKETS_FILE, JSON.stringify({ tickets: [] }, null, 2), "utf-8")
  }
}

function readAll(): Ticket[] {
  try {
    ensureFile()
    const raw = fs.readFileSync(TICKETS_FILE, "utf-8")
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed.tickets) ? parsed.tickets : []
  } catch {
    return []
  }
}

function writeAll(tickets: Ticket[]) {
  ensureFile()
  fs.writeFileSync(TICKETS_FILE, JSON.stringify({ tickets }, null, 2), "utf-8")
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const phone = url.searchParams.get("phone") || ""
    const tickets = readAll()
      .filter((t) => t.phone === phone.replace(/[^\d+]/g, ""))
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    return NextResponse.json({ tickets })
  } catch {
    return NextResponse.json({ tickets: [] })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const phone = String(body.phone || "").replace(/[^\d+]/g, "")
    const subject = String(body.subject || "").trim()
    const message = String(body.message || "").trim()

    if (!phone || !subject || !message) {
      return NextResponse.json({ error: "فیلدهای الزامی خالی هستند" }, { status: 400 })
    }

    const ticket: Ticket = {
      id: `TK-${crypto.randomUUID().slice(0, 8)}`,
      phone,
      subject,
      message,
      status: "open",
      createdAt: new Date().toISOString(),
    }
    const tickets = readAll()
    tickets.push(ticket)
    writeAll(tickets)

    return NextResponse.json({ ticket }, { status: 201 })
  } catch {
    return NextResponse.json({ error: "خطا در ثبت تیکت" }, { status: 500 })
  }
}
