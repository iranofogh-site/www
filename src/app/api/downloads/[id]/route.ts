import { NextResponse } from "next/server"
import { downloadFiles } from "@/data/downloads"

interface Params { params: Promise<{ id: string }> }

export async function GET(_request: Request, { params }: Params) {
  const { id } = await params
  const file = downloadFiles.find((f) => f.id === id)
  if (!file) return NextResponse.json({ error: "فایل یافت نشد" }, { status: 404 })
  return NextResponse.json({ file })
}

export async function PUT(request: Request, { params }: Params) {
  const { id } = await params
  try {
    const body = await request.json()
    const idx = downloadFiles.findIndex((f) => f.id === id)
    if (idx < 0) return NextResponse.json({ error: "فایل یافت نشد" }, { status: 404 })

    downloadFiles[idx] = {
      ...downloadFiles[idx],
      title: body.title ?? downloadFiles[idx].title,
      description: body.description ?? downloadFiles[idx].description,
      fileUrl: body.fileUrl ?? downloadFiles[idx].fileUrl,
      fileSize: body.fileSize ?? downloadFiles[idx].fileSize,
      fileType: body.fileType ?? downloadFiles[idx].fileType,
      icon: body.icon ?? downloadFiles[idx].icon,
      color: body.color ?? downloadFiles[idx].color,
      downloadCount: body.downloadCount != null ? Number(body.downloadCount) : downloadFiles[idx].downloadCount,
    }
    return NextResponse.json({ file: downloadFiles[idx] })
  } catch {
    return NextResponse.json({ error: "خطا در به‌روزرسانی" }, { status: 500 })
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const { id } = await params
  const idx = downloadFiles.findIndex((f) => f.id === id)
  if (idx >= 0) downloadFiles.splice(idx, 1)
  return NextResponse.json({ success: true })
}
