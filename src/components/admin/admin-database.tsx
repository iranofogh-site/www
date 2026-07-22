"use client"

import { useState, useEffect } from "react"
import { toast } from "sonner"
import {
  Database, RefreshCw, Loader2, Trash2, Search, Table,
  AlertTriangle, CheckCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Card, CardContent, CardHeader, CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface TableInfo {
  name: string
  rows: number
  size: string
  engine: string
}

interface DbStatus {
  size: string
  tables: number
  rows: number
  tableDetails: TableInfo[]
}

export function AdminDatabase() {
  const [status, setStatus] = useState<DbStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [optimizing, setOptimizing] = useState(false)
  const [searchReplace, setSearchReplace] = useState({ search: "", replace: "", table: "all" })
  const [doingSearchReplace, setDoingSearchReplace] = useState(false)
  const [cleaning, setCleaning] = useState(false)

  async function load() {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/database")
      const data = await res.json()
      setStatus(data)
    } catch { toast.error("خطا در دریافت اطلاعات دیتابیس") }
    finally { setLoading(false) }
  }

  useEffect(() => {
    const id = setTimeout(() => load(), 0)
    return () => clearTimeout(id)
  }, [])

  async function optimize() {
    setOptimizing(true)
    try {
      const res = await fetch("/api/admin/database?action=optimize", { method: "POST" })
      const data = await res.json()
      if (res.ok) toast.success(data.message || "جداول بهینه شدند")
      else toast.error(data.error || "خطا")
      load()
    } catch { toast.error("خطا در بهینه‌سازی") }
    finally { setOptimizing(false) }
  }

  async function cleanRevisions() {
    setCleaning(true)
    try {
      const res = await fetch("/api/admin/database?action=clean", { method: "POST" })
      const data = await res.json()
      if (res.ok) toast.success(data.message || "پاکسازی انجام شد")
      else toast.error(data.error || "خطا")
      load()
    } catch { toast.error("خطا در پاکسازی") }
    finally { setCleaning(false) }
  }

  async function handleSearchReplace() {
    if (!searchReplace.search) { toast.error("متن جستجو را وارد کنید"); return }
    if (!confirm(`آیا از جایگزینی "${searchReplace.search}" با "${searchReplace.replace}" اطمینان دارید؟`)) return
    setDoingSearchReplace(true)
    try {
      const res = await fetch("/api/admin/database?action=search_replace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(searchReplace),
      })
      const data = await res.json()
      if (res.ok) toast.success(data.message || "جایگزینی انجام شد")
      else toast.error(data.error || "خطا")
    } catch { toast.error("خطا در جایگزینی") }
    finally { setDoingSearchReplace(false) }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h2 className="flex items-center gap-2 text-xl font-bold">
        <Database className="h-5 w-5" /> مدیریت پایگاه داده
      </h2>

      <Card>
        <CardHeader><CardTitle className="text-sm">خلاصه دیتابیس</CardTitle></CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-4"><Loader2 className="h-5 w-5 animate-spin" /></div>
          ) : status ? (
            <>
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="rounded-lg bg-slate-50 p-3 text-center">
                  <div className="text-lg font-bold">{status.size || "۰"}</div>
                  <div className="text-xs text-muted-foreground">حجم کل</div>
                </div>
                <div className="rounded-lg bg-slate-50 p-3 text-center">
                  <div className="text-lg font-bold">{status.tables?.toLocaleString() || "۰"}</div>
                  <div className="text-xs text-muted-foreground">تعداد جداول</div>
                </div>
                <div className="rounded-lg bg-slate-50 p-3 text-center">
                  <div className="text-lg font-bold">{status.rows?.toLocaleString() || "۰"}</div>
                  <div className="text-xs text-muted-foreground">مجموع رکوردها</div>
                </div>
              </div>
              {status.tableDetails?.length > 0 && (
                <div className="max-h-60 overflow-y-auto">
                  {status.tableDetails.map((t) => (
                    <div key={t.name} className="flex items-center justify-between border-b py-2 text-sm">
                      <div className="flex items-center gap-2">
                        <Table className="h-3 w-3 text-muted-foreground" />
                        <span className="font-mono text-xs">{t.name}</span>
                      </div>
                      <div className="flex gap-3 text-xs text-muted-foreground">
                        <span>{t.rows?.toLocaleString() || "۰"} رکورد</span>
                        <span>{t.size || "۰"}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <AlertTriangle className="h-4 w-4" />
              اطلاعات در دسترس نیست
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-sm">عملیات</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between rounded-lg border p-3">
            <div>
              <div className="text-sm font-medium">بهینه‌سازی جداول</div>
              <div className="text-xs text-muted-foreground">بهینه‌سازی و پاکسازی اطلاعات اضافی از جداول</div>
            </div>
            <Button variant="outline" size="sm" onClick={optimize} disabled={optimizing}>
              {optimizing && <Loader2 className="ml-1 h-3 w-3 animate-spin" />}
              <RefreshCw className="ml-1 h-3 w-3" />
              بهینه‌سازی
            </Button>
          </div>
          <div className="flex items-center justify-between rounded-lg border p-3">
            <div>
              <div className="text-sm font-medium">پاکسازی نسخه‌های قدیمی</div>
              <div className="text-xs text-muted-foreground">حذف نسخه‌های پشتیبان قدیمی و اطلاعات موقت</div>
            </div>
            <Button variant="outline" size="sm" onClick={cleanRevisions} disabled={cleaning}>
              {cleaning && <Loader2 className="ml-1 h-3 w-3 animate-spin" />}
              <Trash2 className="ml-1 h-3 w-3" />
              پاکسازی
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-sm">جستجو و جایگزینی در دیتابیس</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="grid gap-3">
            <div className="flex flex-col gap-1.5">
              <Label>متن مورد جستجو</Label>
              <Input value={searchReplace.search} onChange={(e) => setSearchReplace({ ...searchReplace, search: e.target.value })} placeholder="متن قدیمی..." />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>متن جایگزین</Label>
              <Input value={searchReplace.replace} onChange={(e) => setSearchReplace({ ...searchReplace, replace: e.target.value })} placeholder="متن جدید..." />
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleSearchReplace} disabled={doingSearchReplace || !searchReplace.search} variant="outline" size="sm">
              {doingSearchReplace && <Loader2 className="ml-1 h-3 w-3 animate-spin" />}
              <Search className="ml-1 h-3 w-3" />
              جستجو و جایگزینی
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
