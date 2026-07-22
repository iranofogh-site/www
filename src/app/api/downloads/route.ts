import { NextResponse } from "next/server"
import { downloadFiles } from "@/data/downloads"

export async function GET() {
  try {
    return NextResponse.json({ files: downloadFiles })
  } catch {
    return NextResponse.json({ files: [] }, { status: 200 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const file = {
      id: `dl-${Date.now()}`,
      title: String(body.title || "").trim(),
      description: String(body.description || "").trim(),
      fileUrl: String(body.fileUrl || "#"),
      fileSize: String(body.fileSize || ""),
      fileType: String(body.fileType || "PDF"),
      icon: body.icon || "FileText",
      color: body.color || "from-primary to-violet-600",
      downloadCount: Number(body.downloadCount) || 0,
      createdAt: new Date().toLocaleDateString("fa-IR"),
    }
    return NextResponse.json({ file })
  } catch {
    return NextResponse.json({ error: "خطا در ایجاد فایل" }, { status: 500 })
  }
}
