"use client"

import { useState, useEffect } from "react"
import { History, Search, Globe, Monitor, Smartphone, ShieldAlert } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface LoginRecord {
  id: string
  userId: string
  ip: string | null
  userAgent: string | null
  device: string | null
  browser: string | null
  os: string | null
  location: string | null
  status: string
  createdAt: string
}

function toFa(n: number | string): string {
  return String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)])
}

export function AdminLoginHistory() {
  const [logs, setLogs] = useState<LoginRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  const load = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/login-history")
      const data = await res.json()
      setLogs(data.logs || [])
    } catch { /* ignored — best-effort */ }
    setLoading(false)
  }

  useEffect(() => { setTimeout(() => load(), 0) }, [])

  const filtered = logs.filter((l) =>
    l.ip?.includes(search) || l.userId?.includes(search) || l.location?.includes(search) || l.browser?.includes(search)
  )

  if (loading) return <div className="flex items-center justify-center py-20"><div className="size-8 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" /></div>

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm"><History size={16} />تاریخچه ورود کاربران</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <div className="relative">
              <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input placeholder="جستجو در IP، کاربر، مرورگر..." value={search} onChange={(e) => setSearch(e.target.value)} className="pr-9 text-sm" />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead><tr className="border-b text-slate-500">
                <th className="p-2 text-right">زمان</th>
                <th className="p-2 text-right">کاربر</th>
                <th className="p-2 text-right">IP</th>
                <th className="p-2 text-right">دستگاه</th>
                <th className="p-2 text-right">موقعیت</th>
                <th className="p-2 text-center">وضعیت</th>
              </tr></thead>
              <tbody>
                {filtered.map((l) => (
                  <tr key={l.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="p-2 text-slate-600 whitespace-nowrap">{new Date(l.createdAt).toLocaleDateString("fa-IR", { hour: "2-digit", minute: "2-digit" })}</td>
                    <td className="p-2 font-mono text-[10px] text-slate-700">{l.userId?.slice(0, 12)}...</td>
                    <td className="p-2 text-slate-600">{l.ip || "-"}</td>
                    <td className="p-2">
                      <div className="flex items-center gap-1 text-slate-600">
                        {l.os?.includes("Android") || l.os?.includes("iOS") ? <Smartphone size={10} /> : <Monitor size={10} />}
                        {l.browser || "-"}
                      </div>
                    </td>
                    <td className="p-2 text-slate-600">{l.location || "-"}</td>
                    <td className="p-2 text-center">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] ${l.status === "success" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
                        {l.status === "success" ? "موفق" : "ناموفق"}
                      </span>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={6} className="p-8 text-center text-slate-400">تاریخچه‌ای یافت نشد</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
