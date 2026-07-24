import { NextResponse } from "next/server"
import fs from "fs"
import path from "path"
import { requireAdminAuth } from "@/lib/admin-auth"

const CACHE_DIRS = [
  { key: "next", label: "کش Next.js", dir: ".next/cache" },
  { key: "pages", label: "کش صفحات", dir: "cache/pages" },
]

const DATA_DIR = path.join(/* turbopackIgnore: true */ process.cwd(), "data")
const SETTINGS_FILE = path.join(DATA_DIR, "cache-settings.json")

const DEFAULT = {
  pageCacheEnabled: true,
  browserCacheEnabled: true,
  cacheDuration: 3600,
  excludeUrls: [] as string[],
}

export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  const cacheStatus = CACHE_DIRS.map((c) => {
    const fullPath = path.join(/* turbopackIgnore: true */ process.cwd(), c.dir)
    let size = 0
    let exists = false
    if (fs.existsSync(fullPath)) {
      exists = true
      try {
        const walkDir = (dir: string) => {
          const files = fs.readdirSync(dir)
          for (const file of files) {
            const p = path.join(dir, file)
            const stat = fs.statSync(p)
            if (stat.isDirectory()) walkDir(p)
            else size += stat.size
          }
        }
        walkDir(fullPath)
      } catch { size = 0 }
    }
    return { ...c, exists, size }
  })

  let settings = DEFAULT
  try {
    if (fs.existsSync(SETTINGS_FILE)) {
      settings = { ...DEFAULT, ...JSON.parse(fs.readFileSync(SETTINGS_FILE, "utf-8")) }
    }
  } catch {
    // ignore — file may not exist
  }

  return NextResponse.json({ cacheStatus, settings })
}

export async function POST(request: Request) {
  const adminAuth = requireAdminAuth(request, "settings.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const { searchParams } = new URL(request.url)
    const action = searchParams.get("action") || "clear"
    const key = searchParams.get("key")

    if (action === "settings") {
      const body = await request.json()
      if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
      fs.writeFileSync(SETTINGS_FILE, JSON.stringify(body, null, 2), "utf-8")
      return NextResponse.json({ message: "تنظیمات کش ذخیره شد" })
    }

    const dirsToClear = key
      ? CACHE_DIRS.filter((d) => d.key === key)
      : CACHE_DIRS

    for (const c of dirsToClear) {
    const fullPath = path.join(/* turbopackIgnore: true */ process.cwd(), c.dir)
      if (fs.existsSync(fullPath)) {
        try { fs.rmSync(fullPath, { recursive: true, force: true }) }
        catch { /* ignore */ }
      }
    }

    return NextResponse.json({ message: "کش پاکسازی شد" })
  } catch {
    return NextResponse.json({ error: "خطا در مدیریت کش" }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  const adminAuth = requireAdminAuth(request, "settings.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const { searchParams } = new URL(request.url)
    const key = searchParams.get("type") || searchParams.get("key")

    const dirsToClear = key
      ? CACHE_DIRS.filter((d) => d.key === key)
      : CACHE_DIRS

    for (const c of dirsToClear) {
      const fullPath = path.join(/* turbopackIgnore: true */ process.cwd(), c.dir)
      if (fs.existsSync(fullPath)) {
        try { fs.rmSync(fullPath, { recursive: true, force: true }) }
        catch { /* ignore */ }
      }
    }

    return NextResponse.json({ message: "کش پاکسازی شد" })
  } catch {
    return NextResponse.json({ error: "خطا در مدیریت کش" }, { status: 500 })
  }
}
