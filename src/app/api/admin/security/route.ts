import { NextResponse } from "next/server"
import fs from "fs"
import path from "path"
import { requireAdminAuth } from "@/lib/admin-auth"

const DATA_DIR = path.join(process.cwd(), "data")
const FILE = path.join(DATA_DIR, "security-settings.json")

const DEFAULT = {
  twoFactorEnabled: false,
  maxLoginAttempts: 5,
  lockoutDuration: 15,
  sessionTimeout: 60,
  sslEnabled: true,
  captchaEnabled: false,
  captchaSiteKey: "",
  captchaSecretKey: "",
  firewallEnabled: false,
  adminPath: "admin",
  loginNotification: true,
  autoLogoutInactive: true,
  updatedAt: "",
}

function ensureFile() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
  if (!fs.existsSync(FILE)) fs.writeFileSync(FILE, JSON.stringify(DEFAULT, null, 2), "utf-8")
}

export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    ensureFile()
    const raw = fs.readFileSync(FILE, "utf-8")
    return NextResponse.json({ security: { ...DEFAULT, ...JSON.parse(raw) } })
  } catch {
    return NextResponse.json({ security: DEFAULT })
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
    return NextResponse.json({ security: next, message: "تنظیمات امنیتی ذخیره شد" })
  } catch {
    return NextResponse.json({ error: "خطا در ذخیره تنظیمات امنیتی" }, { status: 500 })
  }
}
