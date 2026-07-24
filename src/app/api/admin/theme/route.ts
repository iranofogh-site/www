import { NextResponse } from "next/server"
import fs from "fs"
import path from "path"
import { requireAdminAuth } from "@/lib/admin-auth"

const DATA_DIR = path.join(process.cwd(), "data")
const FILE = path.join(DATA_DIR, "theme-settings.json")

const DEFAULT_THEME = {
  colorPreset: "violet",
  primaryColor: "#7c3aed",
  fontFamily: "vazir",
  logoUrl: "",
  faviconUrl: "",
  customCss: "",
  headerLayout: "default",
  footerLayout: "default",
  borderRadius: "medium",
  animationEnabled: true,
  updatedAt: "",
}

function ensureFile() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
  if (!fs.existsSync(FILE)) fs.writeFileSync(FILE, JSON.stringify(DEFAULT_THEME, null, 2), "utf-8")
}

export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    ensureFile()
    const raw = fs.readFileSync(FILE, "utf-8")
    return NextResponse.json({ theme: { ...DEFAULT_THEME, ...JSON.parse(raw) } })
  } catch {
    return NextResponse.json({ theme: DEFAULT_THEME })
  }
}

export async function POST(request: Request) {
  const adminAuth = requireAdminAuth(request, "settings.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const body = await request.json()
    ensureFile()
    const current = JSON.parse(fs.readFileSync(FILE, "utf-8"))
    const next = { ...current, ...body, updatedAt: new Date().toISOString() }
    fs.writeFileSync(FILE, JSON.stringify(next, null, 2), "utf-8")
    return NextResponse.json({ theme: next, message: "تنظیمات ظاهری ذخیره شد" })
  } catch {
    return NextResponse.json({ error: "خطا در ذخیره تنظیمات ظاهری" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  const adminAuth = requireAdminAuth(request, "settings.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const body = await request.json()
    ensureFile()
    const current = JSON.parse(fs.readFileSync(FILE, "utf-8"))
    const next = { ...current, ...body, updatedAt: new Date().toISOString() }
    fs.writeFileSync(FILE, JSON.stringify(next, null, 2), "utf-8")
    return NextResponse.json({ theme: next, message: "تنظیمات ظاهری ذخیره شد" })
  } catch {
    return NextResponse.json({ error: "خطا در ذخیره تنظیمات ظاهری" }, { status: 500 })
  }
}
