import { NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { prisma } from "@/lib/prisma"
import os from "os"
import { requireAdminAuth } from "@/lib/admin-auth"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  const { searchParams } = new URL(request.url)
  const format = searchParams.get("format")

  const checks: Record<string, unknown> = {
    status: "ok",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: process.env.npm_package_version || "1.0.0",
    memory: process.memoryUsage(),
    environment: process.env.NODE_ENV || "development",
  }
  let allHealthy = true

  // ── Database check ──────────────────────────────────────────
  try {
    const start = Date.now()
    await prisma.$queryRaw`SELECT 1`
    checks.database = { status: "healthy", latencyMs: Date.now() - start }
  } catch (err) {
    checks.database = { status: "unhealthy", error: String(err) }
    allHealthy = false
  }

  // ── Supabase check ──────────────────────────────────────────
  try {
    const supabase = createAdminClient()
    if (supabase) {
      const start = Date.now()
      const { error } = await supabase.from("products").select("id").limit(1)
      checks.supabase = {
        status: error ? "degraded" : "healthy",
        latencyMs: Date.now() - start,
      }
    } else {
      checks.supabase = { status: "not_configured" }
    }
  } catch (err) {
    checks.supabase = { status: "unhealthy", error: String(err) }
    allHealthy = false
  }

  // ── Storage check ───────────────────────────────────────────
  try {
    const mediaCount = await prisma.media.count()
    const downloadCount = await prisma.download.count()
    checks.storage = { status: "healthy", mediaCount, downloadCount }
  } catch (err) {
    checks.storage = { status: "degraded", error: String(err) }
  }

  // ── Key business metrics ────────────────────────────────────
  try {
    const [productCount, orderCount, userCount, totalRevenue] = await Promise.all([
      prisma.product.count(),
      prisma.order.count(),
      prisma.user.count(),
      prisma.order.aggregate({ _sum: { total: true } }),
    ])
    checks.metrics = {
      products: productCount,
      orders: orderCount,
      users: userCount,
      revenue: totalRevenue._sum.total ?? 0,
    }
  } catch {
    checks.metrics = { status: "unavailable" }
  }

  // ── System info ────────────────────────────────────────────
  checks.system = {
    node: process.version,
    platform: process.platform,
    arch: process.arch,
    hostname: os.hostname(),
    cpus: os.cpus().length,
    memory: {
      free: os.freemem(),
      total: os.totalmem(),
      usagePercent: ((1 - os.freemem() / os.totalmem()) * 100).toFixed(1),
    },
    loadAvg: os.loadavg(),
  }

  // ── Prometheus format ───────────────────────────────────────
  if (format === "prometheus") {
    const lines = [
      `# HELP app_health_status Current health status (1=ok, 0=down)`,
      `# TYPE app_health_status gauge`,
      `app_health_status ${allHealthy ? 1 : 0}`,
      ``,
      `# HELP app_uptime_seconds Application uptime in seconds`,
      `# TYPE app_uptime_seconds counter`,
      `app_uptime_seconds ${Math.floor(process.uptime())}`,
      ``,
      `# HELP app_memory_heap_bytes Heap memory in bytes`,
      `# TYPE app_memory_heap_bytes gauge`,
      `app_memory_heap_bytes{type="used"} ${process.memoryUsage().heapUsed}`,
      `app_memory_heap_bytes{type="total"} ${process.memoryUsage().heapTotal}`,
      ``,
      `# HELP app_active_users Total registered users`,
      `# TYPE app_active_users gauge`,
      `app_active_users ${(checks.metrics as Record<string, unknown>)?.users ?? 0}`,
      ``,
      `# HELP app_total_orders Total orders placed`,
      `# TYPE app_total_orders counter`,
      `app_total_orders ${(checks.metrics as Record<string, unknown>)?.orders ?? 0}`,
      ``,
      `# HELP app_total_revenue Total revenue`,
      `# TYPE app_total_revenue counter`,
      `app_total_revenue ${(checks.metrics as Record<string, unknown>)?.revenue ?? 0}`,
      ``,
      `# HELP app_total_products Total products`,
      `# TYPE app_total_products gauge`,
      `app_total_products ${(checks.metrics as Record<string, unknown>)?.products ?? 0}`,
      ``,
      `# HELP app_dependency_status Dependency health (1=ok, 0=error)`,
      `# TYPE app_dependency_status gauge`,
      ...["database", "supabase", "storage"].map(
        (name) =>
          `app_dependency_status{dep="${name}"} ${((checks as Record<string, { status?: string }>)[name])?.status === "healthy" ? 1 : 0}`,
      ),
      ``,
      `# HELP app_db_latency_ms Database query latency`,
      `# TYPE app_db_latency_ms gauge`,
      `app_db_latency_ms ${(checks.database as { status?: string; latencyMs?: number })?.latencyMs ?? 0}`,
    ]
    return new NextResponse(lines.join("\n"), {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    })
  }

  return NextResponse.json(
    { healthy: allHealthy, ...checks },
    { status: allHealthy ? 200 : 503 },
  )
}
