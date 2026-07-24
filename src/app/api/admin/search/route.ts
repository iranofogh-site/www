import { requireAdminAuth } from "@/lib/admin-auth"
// ─── Admin: Search Management API ──────────────────────────────────
// Reports Elasticsearch status. Elasticsearch is optional for a
// medium-sized store (search uses the in-memory searchService), so when
// it is not configured this returns a clean "disabled" status instead of
// an error.
import { NextResponse } from "next/server"
import { getEsClient } from "@/lib/elasticsearch"
import { fullReindex } from "@/lib/search-indexer"

// GET /api/admin/search - ES cluster health & index stats
export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const es = getEsClient()
    const [health, stats] = await Promise.all([
      es.cluster.health(),
      es.indices.stats({ index: "_all" }),
    ])

    const indices = stats.indices || {}
    const indexStats = Object.entries(indices).map(([name, info]) => ({
      name,
      docs: (info as any)?.total?.docs?.count ?? 0,
      size: (info as any)?.total?.store?.size_in_bytes ?? 0,
    }))

    return NextResponse.json({
      success: true,
      cluster: {
        status: health.status,
        nodes: health.number_of_nodes,
        activeShards: health.active_shards,
      },
      indices: indexStats,
    })
  } catch {
    return NextResponse.json({
      success: false,
      disabled: true,
      message: "Elasticsearch فعال نیست؛ جستجو از سرویس داخلی (بدون زیرساخت) استفاده می‌کند.",
    })
  }
}

// POST /api/admin/search - Trigger full reindex
export async function POST(request: Request) {
  const adminAuth = requireAdminAuth(request, "settings.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const result = await fullReindex()
    return NextResponse.json({
      success: true,
      message: "بارگذاری مجدد ایندکس‌ها با موفقیت انجام شد",
      ...result,
    })
  } catch {
    return NextResponse.json({
      success: false,
      disabled: true,
      message: "Elasticsearch فعال نیست؛ عملیات ایندکس‌سازی در دسترس نیست.",
    })
  }
}
