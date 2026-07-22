"use client"

import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import {
  Database,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Loader2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { formatPrice, toPersianDigits } from "@/lib/utils"

interface BackupItem {
  _id: string
  _synced: boolean
  _updatedAt: string
  customer_name?: string
  order_id?: string
  total?: number
  status?: string
  [key: string]: unknown
}

interface BackupResource {
  resource: string
  unsynced: number
  items: BackupItem[]
}

const RESOURCE_LABELS: Record<string, string> = {
  orders: "سفارش‌ها",
  products: "محصولات",
}

export function AdminBackups() {
  const [resources, setResources] = useState<BackupResource[]>([])
  const [loading, setLoading] = useState(true)
  const [syncingId, setSyncingId] = useState<string | null>(null)
  const [syncingAll, setSyncingAll] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/backups")
      const data = await res.json()
      setResources(Array.isArray(data.resources) ? data.resources : [])
    } catch {
      toast.error("خطا در بارگذاری بکاپ‌ها")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const id = setTimeout(() => load(), 0)
    return () => clearTimeout(id)
  }, [load])

  async function syncOne(resource: string, id: string) {
    setSyncingId(`${resource}:${id}`)
    try {
      const res = await fetch("/api/admin/backups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resource, id }),
      })
      const data = await res.json()
      if (res.ok && data.ok) {
        toast.success("با سوپابیس همگام‌سازی شد")
        await load()
      } else {
        toast.error(data.error || "همگام‌سازی ناموفق")
      }
    } catch {
      toast.error("خطا در همگام‌سازی")
    } finally {
      setSyncingId(null)
    }
  }

  async function syncAll(resource: string) {
    setSyncingAll(resource)
    try {
      const res = await fetch("/api/admin/backups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resource, sync: "all" }),
      })
      const data = await res.json()
      const failed = Array.isArray(data.synced) ? data.synced.filter((s: any) => !s.ok) : []
      if (failed.length === 0) {
        toast.success("همه موارد با سوپابیس همگام‌سازی شدند")
      } else {
        toast.warning(`${failed.length} مورد همگام‌سازی نشد`)
      }
      await load()
    } catch {
      toast.error("خطا در همگام‌سازی")
    } finally {
      setSyncingAll(null)
    }
  }

  const totalUnsynced = resources.reduce((sum, r) => sum + r.unsynced, 0)

  return (
    <div className="space-y-4">
      <Card className="border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm text-slate-700">
            <Database size={16} className="text-violet-600" />
            بکاپ محلی و همگام‌سازی
          </CardTitle>
          <CardDescription className="text-xs text-slate-500">
            هر تغییری ابتدا در بکاپ محلی (در سرور) ثبت می‌شود و سپس با سوپابیس همگام‌سازی
            می‌گردد. اگر سوپابیس در دسترس نباشد، این موارد تا زمان وصل شدن اینجا می‌مانند و
            هیچ سفارشی گم نمی‌شود.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Loader2 size={16} className="animate-spin" /> در حال بارگذاری...
            </div>
          ) : totalUnsynced === 0 ? (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-100 bg-emerald-50 p-3 text-sm text-emerald-700">
              <CheckCircle2 size={16} />
              همه موارد با سوپابیس همگام‌سازی شده‌اند.
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-lg border border-amber-100 bg-amber-50 p-3 text-sm text-amber-700">
              <AlertTriangle size={16} />
              {toPersianDigits(totalUnsynced)} مورد در انتظار همگام‌سازی با سوپابیس وجود دارد.
            </div>
          )}
        </CardContent>
      </Card>

      {resources
        .filter((r) => r.unsynced > 0)
        .map((r) => (
          <Card key={r.resource} className="border-slate-200 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-sm text-slate-700">
                {RESOURCE_LABELS[r.resource] || r.resource}
                <Badge variant="secondary">{toPersianDigits(r.unsynced)}</Badge>
              </CardTitle>
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5 text-xs"
                disabled={syncingAll === r.resource}
                onClick={() => syncAll(r.resource)}
              >
                {syncingAll === r.resource ? (
                  <Loader2 size={12} className="animate-spin" />
                ) : (
                  <RefreshCw size={12} />
                )}
                همگام‌سازی همه
              </Button>
            </CardHeader>
            <CardContent className="space-y-2">
              {r.items.map((item) => (
                <div
                  key={item._id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/60 p-3"
                >
                  <div className="text-sm text-slate-700">
                    <span className="font-semibold">
                      {item.customer_name || item.order_id || item._id}
                    </span>
                    <span className="mx-2 text-slate-400">#{item.order_id || item._id}</span>
                    {typeof item.total === "number" && (
                      <span className="text-slate-500">
                        {" - "}
                        {formatPrice(item.total)}
                      </span>
                    )}
                    <span className="mx-2 text-[11px] text-slate-400">
                      {new Date(item._updatedAt).toLocaleString("fa-IR")}
                    </span>
                  </div>
                  <Button
                    size="sm"
                    className="gap-1.5 bg-violet-600 text-white hover:bg-violet-700"
                    disabled={syncingId === `${r.resource}:${item._id}`}
                    onClick={() => syncOne(r.resource, item._id)}
                  >
                    {syncingId === `${r.resource}:${item._id}` ? (
                      <Loader2 size={12} className="animate-spin" />
                    ) : (
                      <RefreshCw size={12} />
                    )}
                    همگام‌سازی
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
    </div>
  )
}
