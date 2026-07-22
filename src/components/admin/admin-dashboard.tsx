"use client"

import { useEffect, useState } from "react"
import {
  Package,
  ShoppingCart,
  DollarSign,
  Clock,
  TrendingUp,
  AlertTriangle,
  BarChart3,
  Activity,
  Server,
  Shield,
  Zap,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import {
  toPersianDigits,
  formatPrice,
  formatNumber,
  cn,
} from "@/lib/utils"
import type { AdminProduct, AdminOrder } from "@/lib/admin-types"
import { ORDER_STATUS_LABEL, ORDER_STATUS_VARIANT } from "@/lib/admin-types"
import { AdminDashboardAnalytics } from "./admin-dashboard-analytics"

interface Stats {
  productCount: number
  orderCount: number
  revenue: number
  pending: number
}

export function AdminDashboard() {
  const [products, setProducts] = useState<AdminProduct[]>([])
  const [orders, setOrders] = useState<AdminOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [dashboardView, setDashboardView] = useState<"overview" | "analytics">("overview")

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        const [pRes, oRes] = await Promise.all([
          fetch("/api/admin/products"),
          fetch("/api/admin/orders"),
        ])
        const pData = await pRes.json()
        const oData = await oRes.json()
        setProducts(pData.products ?? [])
        setOrders(oData.orders ?? [])
      } catch {
        // ignore
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const stats: Stats = {
    productCount: products.length,
    orderCount: orders.length,
    revenue: (orders ?? []).reduce((sum, o) => sum + (o.total || 0), 0),
    pending: (orders ?? []).filter((o) => o.status === "pending").length,
  }

  const recentOrders = orders.slice(0, 5)
  const lowStock = products
    .filter((p) => p.stock < 5)
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 8)

  return (
    <div className="flex flex-col gap-6">
      {/* View Toggle */}
      <div className="flex items-center gap-2">
        <Button
          variant={dashboardView === "overview" ? "default" : "outline"}
          size="sm"
          onClick={() => setDashboardView("overview")}
          className="gap-1.5 text-xs"
        >
          <Activity size={14} />
          نمای کلی
        </Button>
        <Button
          variant={dashboardView === "analytics" ? "default" : "outline"}
          size="sm"
          onClick={() => setDashboardView("analytics")}
          className="gap-1.5 text-xs"
        >
          <BarChart3 size={14} />
          آمار تحلیلی
        </Button>
      </div>

      {dashboardView === "analytics" ? (
        <AdminDashboardAnalytics />
      ) : (
        <>
          {/* Stat cards */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              title="تعداد محصولات"
              value={formatNumber(stats.productCount)}
              icon={Package}
              tone="violet"
              loading={loading}
            />
            <StatCard
              title="تعداد سفارش‌ها"
              value={formatNumber(stats.orderCount)}
              icon={ShoppingCart}
              tone="purple"
              loading={loading}
            />
            <StatCard
              title="درآمد کل"
              value={formatPrice(stats.revenue)}
              icon={DollarSign}
              tone="amber"
              loading={loading}
              compact
            />
            <StatCard
              title="سفارش‌های در انتظار"
              value={formatNumber(stats.pending)}
              icon={Clock}
              tone="rose"
              loading={loading}
            />
          </div>

          {/* Recent orders + low stock */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            {/* Recent orders */}
            <Card className="lg:col-span-3 border-violet-100 shadow-sm">
              <CardHeader className="border-b bg-violet-50/40 py-3">
                <CardTitle className="flex items-center gap-2 text-sm text-violet-800">
                  <TrendingUp size={16} />
                  آخرین سفارش‌ها
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {loading ? (
                  <div className="space-y-2 p-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <Skeleton key={i} className="h-12 w-full" />
                    ))}
                  </div>
                ) : recentOrders.length === 0 ? (
                  <div className="p-8 text-center text-sm text-slate-500">
                    هنوز سفارشی ثبت نشده است.
                  </div>
                ) : (
                  <div className="divide-y">
                    {recentOrders.map((o) => (
                      <div
                        key={o.id}
                        className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                      >
                        <div className="flex min-w-0 flex-col gap-0.5">
                          <span
                            className="font-mono text-xs text-violet-700"
                            dir="ltr"
                          >
                            {o.orderId}
                          </span>
                          <span className="truncate font-medium text-slate-700">
                            {o.customerName}
                          </span>
                          <span className="text-xs text-slate-400">
                            {toPersianDigits(
                              new Date(o.createdAt).toLocaleDateString("fa-IR"),
                            )}
                          </span>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <span className="font-semibold text-slate-800">
                            {formatPrice(o.total)}
                          </span>
                          <Badge
                            variant={
                              ORDER_STATUS_VARIANT[o.status] ?? "secondary"
                            }
                            className="text-[10px]"
                          >
                            {ORDER_STATUS_LABEL[o.status] ?? o.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Low stock */}
            <Card className="lg:col-span-2 border-amber-100 shadow-sm">
              <CardHeader className="border-b bg-amber-50/40 py-3">
                <CardTitle className="flex items-center gap-2 text-sm text-amber-800">
                  <AlertTriangle size={16} />
                  محصولات با موجودی کم
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {loading ? (
                  <div className="space-y-2 p-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <Skeleton key={i} className="h-10 w-full" />
                    ))}
                  </div>
                ) : lowStock.length === 0 ? (
                  <div className="p-8 text-center text-sm text-slate-500">
                    موجودی همه محصولات کافی است.
                  </div>
                ) : (
                  <div className="max-h-80 divide-y overflow-y-auto">
                    {lowStock.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm"
                      >
                        <div className="flex min-w-0 flex-col gap-0.5">
                          <span className="truncate font-medium text-slate-700">
                            {p.name}
                          </span>
                          <span className="text-xs text-slate-400">{p.brand}</span>
                        </div>
                        <Badge
                          variant={p.stock === 0 ? "destructive" : "secondary"}
                          className="text-[10px]"
                        >
                          موجودی: {toPersianDigits(p.stock)}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}

const TONE_CLASSES: Record<
  string,
  { bg: string; ring: string; text: string }
> = {
  violet: {
    bg: "bg-violet-500/10",
    ring: "ring-violet-500/20",
    text: "text-violet-600",
  },
  purple: {
    bg: "bg-purple-500/10",
    ring: "ring-purple-500/20",
    text: "text-purple-600",
  },
  amber: {
    bg: "bg-amber-500/10",
    ring: "ring-amber-500/20",
    text: "text-amber-600",
  },
  rose: {
    bg: "bg-rose-500/10",
    ring: "ring-rose-500/20",
    text: "text-rose-600",
  },
}

function StatCard({
  title,
  value,
  icon: Icon,
  tone,
  loading,
  compact,
}: {
  title: string
  value: string
  icon: React.ComponentType<{ size?: number; className?: string }>
  tone: keyof typeof TONE_CLASSES
  loading?: boolean
  compact?: boolean
}) {
  const t = TONE_CLASSES[tone]
  return (
    <Card className="overflow-hidden border-slate-200 shadow-sm">
      <CardContent className="flex items-center gap-3 p-4">
        <div
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-xl ring-1",
            t.bg,
            t.ring,
            t.text,
          )}
        >
          <Icon size={20} />
        </div>
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-xs text-slate-500">{title}</span>
          {loading ? (
            <Skeleton className="mt-1 h-5 w-20" />
          ) : (
            <span
              className={cn(
                "font-bold text-slate-800",
                compact ? "text-sm" : "text-lg",
              )}
              dir={compact ? "rtl" : "ltr"}
            >
              {value}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
