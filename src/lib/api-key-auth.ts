// ─── API Key Authentication Middleware ───────────────────────────
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export interface ApiKeyAuthResult {
  authenticated: boolean
  userId?: string
  error?: string
  status?: number
}

// Extract and validate API key from request headers
export async function authenticateApiKey(
  request: Request
): Promise<ApiKeyAuthResult> {
  const authHeader = request.headers.get("authorization")
  if (!authHeader) {
    return { authenticated: false, error: "Missing Authorization header", status: 401 }
  }

  // Support: "Bearer iof_..." or "ApiKey iof_..."
  const key = authHeader.replace(/^(Bearer|ApiKey)\s+/i, "").trim()
  if (!key || !key.startsWith("iof_")) {
    return { authenticated: false, error: "Invalid API key format", status: 401 }
  }

  const apiKey = await prisma.apiKey.findUnique({ where: { key } })
  if (!apiKey) {
    return { authenticated: false, error: "API key not found", status: 401 }
  }

  if (!apiKey.isActive) {
    return { authenticated: false, error: "API key is disabled", status: 403 }
  }

  if (apiKey.expiresAt && apiKey.expiresAt < new Date()) {
    return { authenticated: false, error: "API key has expired", status: 403 }
  }

  // Update last used timestamp (fire and forget)
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  prisma.apiKey.update({ where: { id: apiKey.id }, data: { lastUsedAt: new Date() } }).catch(() => {})

  return {
    authenticated: true,
    userId: apiKey.userId || undefined,
  }
}

// Helper to require API key auth
export async function requireApiKey(
  request: Request
): Promise<ApiKeyAuthResult> {
  const result = await authenticateApiKey(request)
  if (!result.authenticated) {
    return result
  }
  return result
}

// Express-style middleware wrapper
export function withApiKeyAuth(
  handler: (req: Request, userId: string) => Promise<Response>
) {
  return async (request: Request) => {
    const auth = await authenticateApiKey(request)
    if (!auth.authenticated || !auth.userId) {
      return NextResponse.json(
        { error: auth.error || "Unauthorized" },
        { status: auth.status || 401 }
      )
    }
    return handler(request, auth.userId)
  }
}
