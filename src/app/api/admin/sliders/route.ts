import { NextResponse } from "next/server"
import { writeFile, readFile } from "fs/promises"
import path from "path"
import { requireAdminAuth } from "@/lib/admin-auth"

const DATA_FILE = path.join(process.cwd(), "data", "sliders.json")

interface SliderItem {
  id: string
  title: string
  subtitle: string
  imageUrl: string
  link: string
  btnText: string
  order: number
  active: boolean
  createdAt: string
}

async function readSlides(): Promise<SliderItem[]> {
  try {
    const data = await readFile(DATA_FILE, "utf-8")
    return JSON.parse(data)
  } catch {
    return []
  }
}

async function writeSlides(slides: SliderItem[]) {
  await writeFile(DATA_FILE, JSON.stringify(slides, null, 2))
}

// GET: List all slides
export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const slides = await readSlides()
    return NextResponse.json({ slides })
  } catch (error) {
    console.error("[sliders GET]", error)
    return NextResponse.json({ error: "خطا در دریافت اسلایدرها" }, { status: 500 })
  }
}

// POST: Create new slide
export async function POST(request: Request) {
  const adminAuth = requireAdminAuth(request, "content.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const body = await request.json()
    const { title, subtitle, imageUrl, link, btnText } = body

    if (!title || !imageUrl) {
      return NextResponse.json({ error: "عنوان و تصویر الزامی است" }, { status: 400 })
    }

    const slides = await readSlides()
    const newSlide: SliderItem = {
      id: `slide-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
      title,
      subtitle: subtitle || "",
      imageUrl,
      link: link || "",
      btnText: btnText || "بیشتر بدانید",
      order: slides.length,
      active: true,
      createdAt: new Date().toISOString(),
    }

    slides.push(newSlide)
    await writeSlides(slides)

    return NextResponse.json({ slide: newSlide, success: true })
  } catch (error) {
    console.error("[sliders POST]", error)
    return NextResponse.json({ error: "خطا در ایجاد اسلاید" }, { status: 500 })
  }
}

// PUT: Update slide
export async function PUT(request: Request) {
  const adminAuth = requireAdminAuth(request, "content.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const body = await request.json()
    const slides = await readSlides()

    // Reorder mode
    if (body.reorder) {
      for (const r of body.reorder) {
        const idx = slides.findIndex((s) => s.id === r.id)
        if (idx !== -1) slides[idx].order = r.order
      }
      slides.sort((a, b) => a.order - b.order)
      await writeSlides(slides)
      return NextResponse.json({ success: true })
    }

    const { id, title, subtitle, imageUrl, link, btnText, active } = body
    if (!id) {
      return NextResponse.json({ error: "شناسه اسلاید الزامی است" }, { status: 400 })
    }

    const index = slides.findIndex((s) => s.id === id)
    if (index === -1) {
      return NextResponse.json({ error: "اسلاید یافت نشد" }, { status: 404 })
    }

    if (title !== undefined) slides[index].title = title
    if (subtitle !== undefined) slides[index].subtitle = subtitle
    if (imageUrl !== undefined) slides[index].imageUrl = imageUrl
    if (link !== undefined) slides[index].link = link
    if (btnText !== undefined) slides[index].btnText = btnText
    if (active !== undefined) slides[index].active = active

    await writeSlides(slides)
    return NextResponse.json({ slide: slides[index], success: true })
  } catch (error) {
    console.error("[sliders PUT]", error)
    return NextResponse.json({ error: "خطا در ویرایش اسلاید" }, { status: 500 })
  }
}

// DELETE: Remove a slide
export async function DELETE(request: Request) {
  const adminAuth = requireAdminAuth(request, "content.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const { id } = await request.json()
    if (!id) {
      return NextResponse.json({ error: "شناسه اسلاید الزامی است" }, { status: 400 })
    }

    const slides = await readSlides()
    const filtered = slides.filter((s) => s.id !== id)
    if (filtered.length === slides.length) {
      return NextResponse.json({ error: "اسلاید یافت نشد" }, { status: 404 })
    }

    // Re-index order
    filtered.forEach((s, i) => s.order = i)
    await writeSlides(filtered)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[sliders DELETE]", error)
    return NextResponse.json({ error: "خطا در حذف اسلاید" }, { status: 500 })
  }
}

// Also expose a public GET for the homepage
export const runtime = "nodejs"
