import { NextResponse, type NextRequest } from "next/server"

export async function updateSession(request: NextRequest) {
  // We don't use Supabase auth (local users.json instead), so just pass through.
  return NextResponse.next({ request })
}
