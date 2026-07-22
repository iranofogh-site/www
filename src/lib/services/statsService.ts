// ─── Admin Dashboard Stats Service ────────────────────────────────
// Aggregates dashboard statistics. Tries Prisma first and falls back to
// a safe zeroed object when the database is unavailable so the admin
// "گزارشات" (reports) tab never hard-fails.

import { prisma } from "@/lib/prisma"

export interface DashboardStats {
  overview: {
    productCount: number
    orderCount: number
    userCount: number
    categoryCount: number
    blogCount: number
    totalRevenue: number
    todayOrders: number
    todayRevenue: number
    pendingOrders: number
    processingOrders: number
    shippedOrders: number
    deliveredOrders: number
    cancelledOrders: number
  }
  revenueByDay: { date: string; amount: number }[]
  ordersByStatus: { status: string; count: number }[]
  lowStock: { id: string; title: string; stock: number; price: number }[]
  timestamp: string
}

const EMPTY_STATS: DashboardStats = {
  overview: {
    productCount: 0,
    orderCount: 0,
    userCount: 0,
    categoryCount: 0,
    blogCount: 0,
    totalRevenue: 0,
    todayOrders: 0,
    todayRevenue: 0,
    pendingOrders: 0,
    processingOrders: 0,
    shippedOrders: 0,
    deliveredOrders: 0,
    cancelledOrders: 0,
  },
  revenueByDay: [],
  ordersByStatus: [],
  lowStock: [],
  timestamp: new Date().toISOString(),
}

async function computeStats(): Promise<DashboardStats> {
  try {
    const [productCount, totalOrders, userCount, orders, categoryCount, blogCount] =
      await Promise.all([
        prisma.product.count({ where: { status: "published" } as any }),
        prisma.order.count(),
        prisma.user.count(),
        prisma.order.findMany({ select: { total: true, status: true, createdAt: true } }),
        prisma.category.count(),
        prisma.blogArticle.count({ where: { status: "published" } as any }),
      ])

    const totalRevenue = (orders ?? []).reduce((sum, o) => sum + Number(o.total), 0)

    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const recentOrders = orders.filter((o) => new Date(o.createdAt) >= thirtyDaysAgo)
    const revenueByDay: Record<string, number> = {}
    for (let i = 0; i < 30; i++) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      revenueByDay[d.toISOString().slice(0, 10)] = 0
    }
    for (const o of recentOrders) {
      const key = new Date(o.createdAt).toISOString().slice(0, 10)
      if (revenueByDay[key] !== undefined) revenueByDay[key] += Number(o.total)
    }

    const statusCounts: Record<string, number> = {}
    for (const o of orders ?? []) statusCounts[o.status] = (statusCounts[o.status] || 0) + 1

    const lowStock = await prisma.product.findMany({
      where: { stock: { lt: 5 } } as any,
      select: { id: true, name: true, stock: true, price: true },
      orderBy: { stock: "asc" },
      take: 10,
    })

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const todayOrders = orders.filter((o) => new Date(o.createdAt) >= today)
    const todayRevenue = (todayOrders ?? []).reduce((sum, o) => sum + Number(o.total), 0)

    return {
      overview: {
        productCount,
        orderCount: totalOrders,
        userCount,
        categoryCount,
        blogCount,
        totalRevenue,
        todayOrders: todayOrders.length,
        todayRevenue,
        pendingOrders: statusCounts["pending"] || 0,
        processingOrders: statusCounts["processing"] || statusCounts["confirmed"] || 0,
        shippedOrders: statusCounts["shipped"] || 0,
        deliveredOrders: statusCounts["delivered"] || 0,
        cancelledOrders: statusCounts["cancelled"] || 0,
      },
      revenueByDay: Object.entries(revenueByDay)
        .map(([date, amount]) => ({ date, amount }))
        .sort((a, b) => a.date.localeCompare(b.date)),
      ordersByStatus: Object.entries(statusCounts).map(([status, count]) => ({ status, count })),
      lowStock: lowStock.map((p: any) => ({
        id: p.id,
        title: p.name,
        stock: p.stock,
        price: p.price,
      })),
      timestamp: new Date().toISOString(),
    }
  } catch (err) {
    console.error("[statsService] Failed to compute stats, returning empty:", err)
    return EMPTY_STATS
  }
}

export async function getDashboardStats(): Promise<DashboardStats> {
  try {
    return await computeStats()
  } catch {
    return EMPTY_STATS
  }
}
