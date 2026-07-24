import { NextResponse } from "next/server"
import fs from "fs"
import path from "path"
import { requireAdminAuth } from "@/lib/admin-auth"

const DATA_DIR = path.join(process.cwd(), "data")
const FILE = path.join(DATA_DIR, "redirects.json")

function ensureFile() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
  if (!fs.existsSync(FILE)) fs.writeFileSync(FILE, "[]", "utf-8")
}

function read(): any[] {
  ensureFile()
  try { return JSON.parse(fs.readFileSync(FILE, "utf-8")) }
  catch { return [] }
}

function write(data: any[]) {
  ensureFile()
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2), "utf-8")
}

export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  return NextResponse.json({ redirects: read() })
}

export async function POST(request: Request) {
  const adminAuth = requireAdminAuth(request, "settings.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const body = await request.json()
    if (!body.from || !body.to) {
      return NextResponse.json({ error: "مسیر مبدأ و مقصد الزامی است" }, { status: 400 })
    }
    const redirects = read()
    const item = {
      id: `redirect-${Date.now()}`,
      from: body.from.startsWith("/") ? body.from : `/${body.from}`,
      to: body.to.startsWith("/") ? body.to : `/${body.to}`,
      type: Number(body.type) || 301,
      isActive: body.isActive !== false,
      hitCount: 0,
      createdAt: new Date().toISOString(),
    }
    redirects.push(item)
    write(redirects)
    return NextResponse.json({ redirect: item }, { status: 201 })
  } catch {
    return NextResponse.json({ error: "خطا در ایجاد ریدایرکت" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  const adminAuth = requireAdminAuth(request, "settings.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const body = await request.json()
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")
    if (!id) return NextResponse.json({ error: "شناسه الزامی است" }, { status: 400 })
    let redirects = read()
    redirects = redirects.map((r: any) => r.id === id ? { ...r, ...body, id: r.id } : r)
    write(redirects)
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
    if (!id) return NextResponse.json({ error: "شناسه الزامی است" }, { status: 400 })
    let redirects = read()
    redirects = redirects.filter((r: any) => r.id !== id)
    write(redirects)
    return NextResponse.json({ message: "حذف شد" })
  } catch {
    return NextResponse.json({ error: "خطا" }, { status: 500 })
  }
}
