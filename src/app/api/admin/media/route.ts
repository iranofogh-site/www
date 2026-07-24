import { NextResponse } from "next/server"
import { writeFile, mkdir, unlink, readFile } from "fs/promises"
import { existsSync } from "fs"
import path from "path"
import { requireAdminAuth } from "@/lib/admin-auth"

const MEDIA_DIR = path.join(process.cwd(), "public", "uploads")
const METADATA_FILE = path.join(process.cwd(), "data", "media-metadata.json")

interface MediaItem {
  id: string
  filename: string
  originalName: string
  url: string
  type: string
  size: number
  width?: number
  height?: number
  alt?: string
  category?: string
  createdAt: string
}

async function ensureDir(dir: string) {
  if (!existsSync(dir)) {
    await mkdir(dir, { recursive: true })
  }
}

async function readMetadata(): Promise<MediaItem[]> {
  try {
    const data = await readFile(METADATA_FILE, "utf-8")
    return JSON.parse(data)
  } catch {
    return []
  }
}

async function writeMetadata(items: MediaItem[]) {
  await ensureDir(path.dirname(METADATA_FILE))
  await writeFile(METADATA_FILE, JSON.stringify(items, null, 2))
}

// GET: List all media files
export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const items = await readMetadata()
    return NextResponse.json({ items })
  } catch (error) {
    console.error("[media GET]", error)
    return NextResponse.json({ error: "خطا در دریافت لیست فایل‌ها" }, { status: 500 })
  }
}

// POST: Upload new media file
export async function POST(request: Request) {
  const adminAuth = requireAdminAuth(request, "content.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const formData = await request.formData()
    const file = formData.get("file") as File | null
    if (!file) {
      return NextResponse.json({ error: "فایلی انتخاب نشده است" }, { status: 400 })
    }

    const alt = (formData.get("alt") as string) || ""
    const category = (formData.get("category") as string) || "عمومی"

    // Validate file type
    const allowedTypes = [
      "image/jpeg", "image/png", "image/gif", "image/webp", "image/avif",
      "application/pdf", "video/mp4", "video/webm",
    ]
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({
        error: "نوع فایل مجاز نیست. فرمت‌های مجاز: jpg, png, gif, webp, avif, pdf, mp4, webm",
      }, { status: 400 })
    }

    await ensureDir(MEDIA_DIR)

    // Generate unique filename
    const ext = file.name.split(".").pop() || "jpg"
    const id = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}`
    const filename = `${id}.${ext}`
    const filepath = path.join(MEDIA_DIR, filename)

    // Write file
    const buffer = Buffer.from(await file.arrayBuffer())
    await writeFile(filepath, buffer)

    // Attempt to get dimensions for images
    let width: number | undefined
    let height: number | undefined
    if (file.type.startsWith("image/")) {
      try {
        const imageSize = await import("image-size")
        const { readFile } = await import("fs/promises")
        const fileBuffer = await readFile(filepath)
        const dimensions = imageSize.imageSize(fileBuffer)
        width = dimensions.width
        height = dimensions.height
      } catch {
        // image-size not available
      }
    }

    const item: MediaItem = {
      id,
      filename,
      originalName: file.name,
      url: `/uploads/${filename}`,
      type: file.type,
      size: file.size,
      width,
      height,
      alt,
      category,
      createdAt: new Date().toISOString(),
    }

    const items = await readMetadata()
    items.unshift(item)
    await writeMetadata(items)

    return NextResponse.json({ item, success: true })
  } catch (error) {
    console.error("[media POST]", error)
    return NextResponse.json({ error: "خطا در آپلود فایل" }, { status: 500 })
  }
}

// DELETE: Remove a media file
export async function DELETE(request: Request) {
  const adminAuth = requireAdminAuth(request, "content.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const { id } = await request.json()
    if (!id) {
      return NextResponse.json({ error: "شناسه فایل الزامی است" }, { status: 400 })
    }

    const items = await readMetadata()
    const index = items.findIndex((item) => item.id === id)
    if (index === -1) {
      return NextResponse.json({ error: "فایل یافت نشد" }, { status: 404 })
    }

    const item = items[index]
    const filepath = path.join(MEDIA_DIR, item.filename)
    try {
      await unlink(filepath)
    } catch {
      // File might not exist
    }

    items.splice(index, 1)
    await writeMetadata(items)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[media DELETE]", error)
    return NextResponse.json({ error: "خطا در حذف فایل" }, { status: 500 })
  }
}

// PATCH: Update media metadata
export async function PATCH(request: Request) {
  const adminAuth = requireAdminAuth(request, "content.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const body = await request.json()
    const { id, alt, category } = body
    if (!id) {
      return NextResponse.json({ error: "شناسه فایل الزامی است" }, { status: 400 })
    }

    const items = await readMetadata()
    const index = items.findIndex((item) => item.id === id)
    if (index === -1) {
      return NextResponse.json({ error: "فایل یافت نشد" }, { status: 404 })
    }

    if (alt !== undefined) items[index].alt = alt
    if (category !== undefined) items[index].category = category
    await writeMetadata(items)

    return NextResponse.json({ item: items[index], success: true })
  } catch (error) {
    console.error("[media PATCH]", error)
    return NextResponse.json({ error: "خطا در بروزرسانی" }, { status: 500 })
  }
}
