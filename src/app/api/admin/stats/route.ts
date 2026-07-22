// ─── Admin Dashboard Stats API ──────────────────────────────────
// GET /api/admin/stats
import { NextResponse } from "next/server"
import { getDashboardStats } from "@/lib/services/statsService"

export const dynamic = "force-dynamic"

export async function GET() {
  // The service returns a safe zeroed object when the DB is unavailable,
  // so this endpoint never 500s and the reports tab always renders.
  const data = await getDashboardStats()
  return NextResponse.json(data)
}
