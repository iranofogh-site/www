import { NextRequest, NextResponse } from "next/server"
import { requireAdminAuth } from "@/lib/admin-auth"

const AI_API_URL = process.env.AI_API_URL || "https://iranofogh.site/api/v1/ai"
const AI_API_KEY = process.env.AI_API_KEY || ""

export async function POST(request: NextRequest) {
  const adminAuth = requireAdminAuth(request, "settings.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const body = await request.json()
    const { action, messages, productId, type, topic, title, keywords, tone } = body

    const payload: Record<string, unknown> = { action }

    if (action === "chat") {
      payload.messages = messages || []
      if (productId) payload.productId = productId
    } else if (action === "content") {
      payload.type = type
      if (topic) payload.topic = topic
      if (title) payload.title = title
      if (keywords) payload.keywords = keywords
      if (tone) payload.tone = tone
    } else if (action === "manager") {
      payload.messages = messages || []
    } else if (action === "insights") {
      // no additional params needed
    } else {
      return NextResponse.json({ error: "عملیات نامعتبر است" }, { status: 400 })
    }

    const res = await fetch(AI_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${AI_API_KEY}`,
      },
      body: JSON.stringify(payload),
    })

    if (!res.ok) {
      const text = await res.text()
      return NextResponse.json(
        { error: `خطا در سرویس هوش مصنوعی: ${res.status} ${text}` },
        { status: res.status },
      )
    }

    const data = await res.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error("[admin/ai] error", error)
    return NextResponse.json({ error: "خطا در ارتباط با سرور هوش مصنوعی" }, { status: 500 })
  }
}
