"use client"

import { useState, useEffect } from "react"
import { toast } from "sonner"
import {
  Zap, RefreshCw, Loader2, Trash2, CheckCircle, AlertCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Card, CardContent, CardHeader, CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface CacheStatus {
  size: string
  fileCount: number
  pagesCached: number
  isEnabled: boolean
}

interface CacheSettings {
  pageCacheEnabled: boolean
  browserCacheEnabled: boolean
  cacheDuration: number
  excludeUrls: string[]
}

export function AdminCache() {
  const [status, setStatus] = useState<CacheStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [clearing, setClearing] = useState<string | null>(null)
  const [settings, setSettings] = useState<CacheSettings | null>(null)

  async function load() {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/cache")
      const data = await res.json()
      setStatus(data)
      setSettings(data.settings ?? null)
    } catch { /* ignore */ }
    finally { setLoading(false) }
  }

  useEffect(() => {
    const id = setTimeout(() => load(), 0)
    return () => clearTimeout(id)
  }, [])

  async function clearCache(type: string) {
    setClearing(type)
    try {
      const res = await fetch(`/api/admin/cache?type=${type}`, { method: "DELETE" })
      const data = await res.json()
      if (res.ok) {
        toast.success(data.message || "کش پاک شد")
        load()
      } else toast.error(data.error || "خطا")
    } catch { toast.error("خطا در پاکسازی کش") }
    finally { setClearing(null) }
  }

  async function toggleCache(v: boolean) {
    const next = { ...(settings ?? { pageCacheEnabled: true, browserCacheEnabled: true, cacheDuration: 3600, excludeUrls: [] }), pageCacheEnabled: v }
    setSettings(next)
    try {
      const res = await fetch("/api/admin/cache?action=settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      })
      if (res.ok) toast.success(v ? "کش فعال شد" : "کش غیرفعال شد")
    } catch { setSettings({ ...next, pageCacheEnabled: !v }); toast.error("خطا") }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h2 className="flex items-center gap-2 text-xl font-bold">
        <Zap className="h-5 w-5" /> مدیریت کش
      </h2>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">وضعیت کش</CardTitle>
            <div className="flex items-center gap-2">
              <Switch checked={settings?.pageCacheEnabled ?? true} onCheckedChange={toggleCache} />
              <Label>{(settings?.pageCacheEnabled ?? true) ? "فعال" : "غیرفعال"}</Label>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-4"><Loader2 className="h-5 w-5 animate-spin" /></div>
          ) : status ? (
            <div className="grid grid-cols-3 gap-4">
              <div className="rounded-lg bg-slate-50 p-3 text-center">
                <div className="text-lg font-bold">{status.size || "۰"}</div>
                <div className="text-xs text-muted-foreground">حجم کش</div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3 text-center">
                <div className="text-lg font-bold">{status.fileCount?.toLocaleString() || "۰"}</div>
                <div className="text-xs text-muted-foreground">فایل‌های کش</div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3 text-center">
                <div className="text-lg font-bold">{status.pagesCached?.toLocaleString() || "۰"}</div>
                <div className="text-xs text-muted-foreground">صفحات ذخیره شده</div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <AlertCircle className="h-4 w-4" />
              اطلاعات کش در دسترس نیست
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-sm">پاکسازی کش</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {[
            { id: "pages", label: "کش صفحات", desc: "پاکسازی تمام صفحات ذخیره شده" },
            { id: "images", label: "کش تصاویر", desc: "پاکسازی تصاویر کش شده" },
            { id: "api", label: "کش API", desc: "پاکسازی پاسخ‌های API" },
            { id: "all", label: "پاکسازی همه", desc: "پاکسازی کامل تمام کش‌ها" },
          ].map((item) => (
            <div key={item.id} className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <div className="text-sm font-medium">{item.label}</div>
                <div className="text-xs text-muted-foreground">{item.desc}</div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => clearCache(item.id)}
                disabled={clearing === item.id}
              >
                {clearing === item.id ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Trash2 className="h-3 w-3" />
                )}
                پاکسازی
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
