"use client"

import { useState, useEffect, useCallback } from "react"
import { toast } from "sonner"
import {
  Mail, Trash2, Search, Download, Loader2, Users, CheckCircle, XCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Card, CardContent, CardHeader, CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

interface Subscriber {
  id: string
  email: string
  name: string
  subscribedAt: string
  status: "active" | "unsubscribed"
  unsubscribedAt?: string
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("fa-IR", {
    year: "numeric", month: "short", day: "numeric",
  })
}

export function AdminNewsletter() {
  const [subs, setSubs] = useState<Subscriber[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<"all" | "active" | "unsubscribed">("all")

  const loadSubs = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/newsletter")
      const data = await res.json()
      setSubs(data.subscribers ?? [])
    } catch {
      toast.error("خطا در دریافت لیست")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const id = setTimeout(() => loadSubs(), 0)
    return () => clearTimeout(id)
  }, [loadSubs])

  const filtered = subs.filter((s) => {
    if (filter === "active" && s.status !== "active") return false
    if (filter === "unsubscribed" && s.status !== "unsubscribed") return false
    if (search) {
      const q = search.toLowerCase()
      return s.email.toLowerCase().includes(q) || s.name.toLowerCase().includes(q)
    }
    return true
  })

  const handleUnsubscribe = async (id: string) => {
    try {
      const res = await fetch("/api/admin/newsletter", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: "unsubscribed" }),
      })
      if (!res.ok) throw new Error("خطا")
      toast.success("کاربر لغو اشتراک شد")
      loadSubs()
    } catch {
      toast.error("خطا در بروزرسانی")
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("آیا از حذف این کاربر اطمینان دارید؟")) return
    try {
      const res = await fetch("/api/admin/newsletter", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      })
      if (!res.ok) throw new Error("خطا")
      toast.success("حذف شد")
      setSubs((prev) => prev.filter((s) => s.id !== id))
    } catch {
      toast.error("خطا در حذف")
    }
  }

  const exportCSV = () => {
    const active = subs.filter((s) => s.status === "active")
    const csv = "ایمیل,نام,تاریخ عضویت\n" + active.map((s) => `"${s.email}","${s.name}","${formatDate(s.subscribedAt)}"`).join("\n")
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "newsletter-subscribers.csv"
    a.click()
    URL.revokeObjectURL(url)
    toast.success("فایل CSV دانلود شد")
  }

  const activeCount = subs.filter((s) => s.status === "active").length

  return (
    <div className="flex flex-col gap-4">
      <Card className="overflow-hidden border-slate-200 shadow-sm">
        <CardHeader className="border-b bg-slate-50/60 py-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="flex items-center gap-2 text-sm text-slate-700">
              <Mail size={16} className="text-violet-600" />
              مدیریت خبرنامه
              <Badge variant="secondary" className="text-[10px]">{subs.length} کاربر</Badge>
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={exportCSV}>
                <Download size={14} />
                خروجی CSV
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-3 p-3">
            <Users size={20} className="text-violet-600" />
            <div>
              <p className="text-lg font-bold text-slate-800">{subs.length}</p>
              <p className="text-[10px] text-slate-500">کل کاربران</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-3">
            <CheckCircle size={20} className="text-green-600" />
            <div>
              <p className="text-lg font-bold text-green-700">{activeCount}</p>
              <p className="text-[10px] text-slate-500">فعال</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-3">
            <XCircle size={20} className="text-red-400" />
            <div>
              <p className="text-lg font-bold text-slate-800">{subs.length - activeCount}</p>
              <p className="text-[10px] text-slate-500">لغو اشتراک</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input placeholder="جستجوی ایمیل یا نام..." value={search} onChange={(e) => setSearch(e.target.value)} className="h-9 pr-9 text-sm" />
        </div>
        <div className="flex gap-1">
          {(["all", "active", "unsubscribed"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={cn("rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                filter === f ? "bg-violet-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              )}
            >
              {f === "all" ? "همه" : f === "active" ? "فعال" : "لغو اشتراک"}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full rounded-lg" />)}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="border-dashed border-slate-300">
          <CardContent className="flex flex-col items-center gap-3 py-12">
            <Mail size={40} className="text-slate-300" />
            <p className="text-sm text-slate-500">کاربری یافت نشد</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-slate-50 text-xs text-slate-500">
                  <th className="px-3 py-2 text-right">ایمیل</th>
                  <th className="px-3 py-2 text-right">نام</th>
                  <th className="px-3 py-2 text-right">تاریخ عضویت</th>
                  <th className="px-3 py-2 text-right">وضعیت</th>
                  <th className="px-3 py-2 text-right">عملیات</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s.id} className="border-b last:border-0 hover:bg-slate-50">
                    <td className="px-3 py-2.5 text-slate-700" dir="ltr">{s.email}</td>
                    <td className="px-3 py-2.5 text-slate-600">{s.name || "-"}</td>
                    <td className="px-3 py-2.5 text-slate-500 text-[10px]">{formatDate(s.subscribedAt)}</td>
                    <td className="px-3 py-2.5">
                      <Badge variant={s.status === "active" ? "default" : "secondary"} className="text-[9px]">
                        {s.status === "active" ? "فعال" : "لغو شده"}
                      </Badge>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex gap-1">
                        {s.status === "active" ? (
                          <Button variant="ghost" size="sm" className="h-7 text-[10px] text-amber-600 hover:bg-amber-50"
                            onClick={() => handleUnsubscribe(s.id)}>
                            لغو اشتراک
                          </Button>
                        ) : null}
                        <Button variant="ghost" size="sm" className="h-7 text-[10px] text-red-600 hover:bg-red-50"
                          onClick={() => handleDelete(s.id)}>
                          <Trash2 size={12} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
