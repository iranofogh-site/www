"use client"

import { useEffect, useState, useMemo } from "react"
import {
  Package,
  ShoppingCart,
  Users,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Clock,
  AlertTriangle,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { toPersianDigits, formatPrice, formatNumber } from "@/lib/utils"

// ─── Types ──────────────────────────────────────────────────────
interface Overview {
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

interface RevenueDay {
  date: string
  amount: number
}

interface StatusCount {
  status: string
  count: number
}

interface LowStockItem {
  id: string
  title: string
  stock: number
  price: number
}

interface StatsData {
  overview: Overview
  revenueByDay: RevenueDay[]
  ordersByStatus: StatusCount[]
  lowStock: LowStockItem[]
  timestamp: string
}

const STATUS_LABELS: Record<string, string> = {
  pending: "در انتظار",
  confirmed: "تایید شده",
  processing: "در حال پردازش",
  shipped: "ارسال شده",
  delivered: "تحویل شده",
  cancelled: "لغو شده",
  returned: "مرجوعی",
}

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  confirmed: "bg-blue-100 text-blue-800 border-blue-200",
  processing: "bg-violet-100 text-violet-800 border-violet-200",
  shipped: "bg-sky-100 text-sky-800 border-sky-200",
  delivered: "bg-green-100 text-green-800 border-green-200",
  cancelled: "bg-red-100 text-red-800 border-red-200",
  returned: "bg-gray-100 text-gray-800 border-gray-200",
}

// ─── Mini Sparkline ────────────────────────────────────────────
function Sparkline({ data }: { data: number[] }) {
  if (data.length === 0) return null
  const max = Math.max(...data, 1)
  const min = Math.min(...data, 0)
  const range = max - min || 1
  const w = 120
  const h = 32
  const points = data
    .map((v, i) => {
      const x = (i / (data.length - 1 || 1)) * w
      const y = h - ((v - min) / range) * h
      return `${x},${y}`
    })
    .join(" ")
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-8 w-full max-w-[120px]">
      <polyline
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
        className="text-blue-500"
      />
    </svg>
  )
}

// ─── Stat Card ──────────────────────────────────────────────────
function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  loading,
}: {
  title: string
  value: string
  subtitle?: string
  icon: React.ElementType
  trend?: "up" | "down"
  loading?: boolean
}) {
  if (loading) {
    return (
      <Card>
        <CardContent className="p-4">
          <Skeleton className="mb-2 h-4 w-20" />
          <Skeleton className="h-7 w-28" />
        </CardContent>
      </Card>
    )
  }
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">{title}</p>
            <p className="text-xl font-bold tracking-tight">{value}</p>
            {subtitle && (
              <p className="text-xs text-muted-foreground">{subtitle}</p>
            )}
          </div>
          <div className="flex flex-col items-end gap-1">
            <Icon className="h-5 w-5 text-muted-foreground/60" />
            {trend && (
              <TrendingUp
                className={`h-3 w-3 ${
                  trend === "up" ? "text-green-500" : "text-red-500"
                }`}
              />
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// ─── Main Component ────────────────────────────────────────────
export function AdminDashboardAnalytics() {
  const [data, setData] = useState<StatsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    const id = setTimeout(() => {
      setLoading(true)
      fetch("/api/admin/stats")
        .then((r) => {
          if (!r.ok) throw new Error("Failed")
          return r.json()
        })
        .then(setData)
        .catch(() => setError(true))
        .finally(() => setLoading(false))
    }, 0)
    return () => clearTimeout(id)
  }, [])

  const revenueTotal = data?.overview.totalRevenue ?? 0
  const revenueTrend = useMemo(() => {
    if (!data?.revenueByDay || data.revenueByDay.length < 7) return "up"
    const last7 = data.revenueByDay.slice(-7)
    const prev7 = data.revenueByDay.slice(-14, -7)
    const sumLast = last7.reduce((a, b) => a + b.amount, 0)
    const sumPrev = prev7.reduce((a, b) => a + b.amount, 0)
    return sumLast >= sumPrev ? "up" : "down"
  }, [data])

  if (error) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-sm text-muted-foreground">
          خطا در بارگذاری آمار
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {/* ── Overview Cards ──────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          title="محصولات"
          value={formatNumber(data?.overview.productCount ?? 0)}
          icon={Package}
          loading={loading}
        />
        <StatCard
          title="سفارش‌ها"
          value={formatNumber(data?.overview.orderCount ?? 0)}
          subtitle={
            data
              ? `${formatNumber(data.overview.todayOrders)} امروز`
              : undefined
          }
          icon={ShoppingCart}
          loading={loading}
        />
        <StatCard
          title="کاربران"
          value={formatNumber(data?.overview.userCount ?? 0)}
          icon={Users}
          loading={loading}
        />
        <StatCard
          title="درآمد کل"
          value={formatPrice(revenueTotal)}
          subtitle={
            data
              ? `${formatPrice(data.overview.todayRevenue)} امروز`
              : undefined
          }
          trend={revenueTrend}
          icon={DollarSign}
          loading={loading}
        />
      </div>

      {/* ── Revenue Chart ───────────────────────────────────── */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">
            درآمد ۳۰ روز اخیر
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <Skeleton className="h-32 w-full" />
          ) : (
            <div className="h-32">
              <SimpleBarChart data={data?.revenueByDay ?? []} />
            </div>
          )}
        </CardContent>
      </Card>

      {/* ── Bottom Grid ─────────────────────────────────────── */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Orders by status */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              وضعیت سفارش‌ها
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-6 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {(data?.ordersByStatus ?? []).map((s) => (
                  <div
                    key={s.status}
                    className="flex items-center justify-between text-sm"
                  >
                    <Badge
                      variant="outline"
                      className={
                        STATUS_COLORS[s.status] ||
                        "bg-gray-100 text-gray-800"
                      }
                    >
                      {STATUS_LABELS[s.status] || s.status}
                    </Badge>
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-24 overflow-hidden rounded-full bg-gray-100">
                        <div
                          className="h-full rounded-full bg-blue-500 transition-all"
                          style={{
                            width: `${
                              data && data.overview.orderCount > 0
                                ? (s.count / data.overview.orderCount) * 100
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                      <span className="w-8 text-right font-mono text-xs">
                        {formatNumber(s.count)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Low stock */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              محصولات کم‌موجود
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-6 w-full" />
                ))}
              </div>
            ) : (data?.lowStock ?? []).length === 0 ? (
              <p className="py-4 text-center text-sm text-muted-foreground">
                همه محصولات موجودی کافی دارند
              </p>
            ) : (
              <div className="space-y-2">
                {(data?.lowStock ?? []).map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="truncate font-medium">{p.title}</span>
                    <span
                      className={`font-mono text-xs ${
                        p.stock === 0
                          ? "text-red-600 font-bold"
                          : "text-amber-600"
                      }`}
                    >
                      {p.stock === 0 ? "ناموجود" : `${p.stock} عدد`}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Last updated */}
      {data?.timestamp && (
        <p className="text-xs text-muted-foreground">
          آخرین بروزرسانی:{" "}
          {toPersianDigits(
            new Date(data.timestamp).toLocaleString("fa-IR"),
          )}
        </p>
      )}
    </div>
  )
}

// ─── Simple SVG Bar Chart ───────────────────────────────────────
function SimpleBarChart({ data }: { data: RevenueDay[] }) {
  if (data.length === 0) return null

  const maxAmount = Math.max(...data.map((d) => d.amount), 1)
  const w = data.length * 12
  const h = 128
  const barW = 8

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-full w-full">
      {data.map((d, i) => {
        const barH = (d.amount / maxAmount) * (h - 20)
        const x = i * 12
        const y = h - 10 - barH
        return (
          <g key={d.date}>
            <rect
              x={x}
              y={y}
              width={barW}
              height={barH || 1}
              rx={2}
              className={`${
                d.amount > 0
                  ? "fill-blue-500 hover:fill-blue-700"
                  : "fill-gray-200"
              } transition-colors`}
            >
              <title>
                {d.date}: {formatPrice(d.amount)}
              </title>
            </rect>
          </g>
        )
      })}
    </svg>
  )
}
