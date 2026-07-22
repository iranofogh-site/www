import { NextResponse } from "next/server"
import { readFile } from "fs/promises"
import path from "path"

// Public API - returns only active sliders in order
export async function GET() {
  try {
    const data = await readFile(path.join(process.cwd(), "data", "sliders.json"), "utf-8")
    const slides = JSON.parse(data)
    const active = slides
      .filter((s: { active: boolean }) => s.active)
      .sort((a: { order: number }, b: { order: number }) => a.order - b.order)
      .map((s: { id: string; title: string; subtitle: string; imageUrl: string; link: string; btnText: string }) => ({
        id: s.id,
        title: s.title,
        subtitle: s.subtitle,
        imageUrl: s.imageUrl,
        link: s.link,
        btnText: s.btnText,
      }))
    return NextResponse.json({ slides: active })
  } catch {
    return NextResponse.json({ slides: [] })
  }
}
