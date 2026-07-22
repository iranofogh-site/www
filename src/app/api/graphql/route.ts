// ─── GraphQL API Route ──────────────────────────────────────────
// Uses graphql-yoga to serve a full GraphQL API at /api/graphql
// Supports both GET (for GraphiQL) and POST (for queries/mutations)

import { createYoga } from "graphql-yoga"
import { schema } from "@/lib/graphql/schema"
import { createAdminClient } from "@/lib/supabase/admin"

const yoga = createYoga({
  schema,
  context: async ({ request }) => {
    // Extract user context from Authorization header
    let userId: string | undefined
    const authHeader = request.headers.get("authorization")
    if (authHeader?.startsWith("Bearer ")) {
      try {
        const supabase = createAdminClient()
        if (supabase) {
          const token = authHeader.slice(7)
          const { data } = await supabase.auth.getUser(token)
          userId = data.user?.id
        }
      } catch {
        // Token invalid or expired
      }
    }
    return { userId }
  },
  graphiql: process.env.NODE_ENV !== "production",
  cors: {
    origin: process.env.CORS_ORIGIN?.split(",") || ["*"],
    credentials: true,
  },
})

export async function GET(request: Request) {
  return yoga.fetch(request)
}

export async function POST(request: Request) {
  return yoga.fetch(request)
}
