import { NextResponse } from "next/server"

export const runtime = "nodejs"

const AI_API_KEY = process.env.AI_API_KEY
const AI_API_URL =
  process.env.AI_API_URL ||
  "https://aiafagh.space-z.ai/api/v1/ai"

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
}

function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 })
}

function proxyToAI(
  body: Record<string, unknown>,
): Promise<NextResponse> | NextResponse {
  return fetch(`${AI_API_URL}/api/v1/ai`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  })
    .then(async (res) => {
      const text = await res.text()
      try {
        return NextResponse.json(JSON.parse(text), { status: res.status })
      } catch {
        return NextResponse.json(
          { raw: text },
          { status: res.status },
        )
      }
    })
    .catch((error) => {
      console.error("[ai] proxy error:", error)
      return NextResponse.json(
        { error: "AI service unavailable" },
        { status: 502 },
      )
    })
}

export async function POST(request: Request) {
  const authHeader = request.headers.get("authorization")
  const apiKeyHeader = request.headers.get("x-api-key")

  const key =
    authHeader?.replace(/^Bearer\s+/i, "").trim() || apiKeyHeader?.trim()

  if (AI_API_KEY && key !== AI_API_KEY) {

    return unauthorized()
  }

  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return badRequest("Invalid JSON body")
  }

  const action = String(body.action || "").trim()

  if (!action) {
    return badRequest("Missing action")
  }

  if (!["chat", "content", "manager", "insights"].includes(action)) {
    return badRequest("Unknown action")
  }

  try {
    return await proxyToAI(body)
  } catch (error) {
    console.error("[ai] request error:", error)
    return NextResponse.json(
      { error: "Unexpected server error" },
      { status: 500 },
    )
  }
}
