import { NextResponse } from "next/server"
import fs from "fs"
import path from "path"

const DATA_DIR = path.join(process.cwd(), "data")
const FILE = path.join(DATA_DIR, "analytics-settings.json")

const DEFAULT = {
  googleAnalyticsId: "",
  googleTagManagerId: "",
  facebookPixelId: "",
  searchConsoleId: "",
  customHeadScripts: "",
  customBodyScripts: "",
  enabled: true,
  updatedAt: "",
}

function ensureFile() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
  if (!fs.existsSync(FILE)) fs.writeFileSync(FILE, JSON.stringify(DEFAULT, null, 2), "utf-8")
}

export async function GET() {
  try {
    ensureFile()
    const raw = fs.readFileSync(FILE, "utf-8")
    return NextResponse.json({ analytics: { ...DEFAULT, ...JSON.parse(raw) } })
  } catch {
    return NextResponse.json({ analytics: DEFAULT })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    ensureFile()
    const current = JSON.parse(fs.readFileSync(FILE, "utf-8"))
    const next = { ...current, ...body, updatedAt: new Date().toISOString() }
    fs.writeFileSync(FILE, JSON.stringify(next, null, 2), "utf-8")
    return NextResponse.json({ analytics: next, message: "کدهای ردیابی ذخیره شدند" })
  } catch {
    return NextResponse.json({ error: "خطا در ذخیره کدهای ردیابی" }, { status: 500 })
  }
}
