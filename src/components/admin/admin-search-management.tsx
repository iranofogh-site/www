"use client"

import { useState, useEffect, useCallback } from "react"
import { Search, Database, RefreshCw, CheckCircle2, AlertCircle, Loader2, HardDrive, Activity } from "lucide-react"

function formatBytes(bytes: number): string {
  if (!bytes || bytes === 0) return "0 B"
  const units = ["B", "KB", "MB", "GB", "TB"]
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${units[i]}`
}

interface SearchStats {
  docCount: number
  indexSize: string
  indices: { name: string; docs: number; size: string }[]
  clusterStatus: string
  nodeCount: number
}

export function AdminSearchManagement() {
  const [stats, setStats] = useState<SearchStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [reindexing, setReindexing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await fetch("/api/admin/search")
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || `خطا در دریافت وضعیت (${res.status})`)
      }
      const data = await res.json()
      const indices = Array.isArray(data.indices) ? data.indices : []
      const totalDocs = indices.reduce((sum: number, idx: { docs?: number }) => sum + (idx.docs ?? 0), 0)
      const totalSize = indices.reduce((sum: number, idx: { size?: number }) => sum + (idx.size ?? 0), 0)
      setStats({
        docCount: totalDocs,
        indexSize: formatBytes(totalSize),
        indices: indices.map((idx: { name: string; docs?: number; size?: number }) => ({
          name: idx.name,
          docs: idx.docs ?? 0,
          size: formatBytes(idx.size ?? 0),
        })),
        clusterStatus: data.cluster?.status ?? "unknown",
        nodeCount: data.cluster?.nodes ?? 0,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در ارتباط با سرور")
      setStats(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const id = setTimeout(() => fetchStats(), 0)
    return () => clearTimeout(id)
  }, [fetchStats])

  const handleReindex = async () => {
    if (!confirm("آیا از بازسازی ایندکس جستجو اطمینان دارید؟ این عملیات ممکن است چند دقیقه طول بکشد.")) return
    try {
      setReindexing(true)
      setMessage(null)
      setError(null)
      const res = await fetch("/api/admin/search", { method: "POST" })
      const data = await res.json()
      if (data.success) {
        setMessage(`✅ ایندکس با موفقیت بازسازی شد: ${data.products ?? 0} محصول، ${data.categories ?? 0} دسته‌بندی، ${data.blogs ?? 0} مقاله`)
        fetchStats()
      } else {
        const errorMessage = data.error || data.message || "خطا در بازسازی ایندکس"
        setMessage(`❌ ${errorMessage}`)
      }
    } catch (err) {
      setMessage(`❌ ${err instanceof Error ? err.message : "خطا در ارتباط با سرور"}`)
    } finally {
      setReindexing(false)
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-indigo-100">
            <Search size={20} className="text-indigo-600" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-800">مدیریت جستجوی پیشرفته</h2>
            <p className="text-xs text-slate-500">Elasticsearch</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchStats}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            به‌روزرسانی
          </button>
          <button
            type="button"
            onClick={handleReindex}
            disabled={reindexing}
            className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-50"
          >
            <Database size={14} className={reindexing ? "animate-spin" : ""} />
            {reindexing ? "در حال بازسازی..." : "بازسازی ایندکس"}
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-3 flex items-center gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-700">
          <AlertCircle size={14} />
          {error}
        </div>
      )}

      {message && (
        <div className="mt-3 flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-xs text-emerald-700">
          <CheckCircle2 size={14} />
          {message}
        </div>
      )}

      {loading && !stats && (
        <div className="mt-4 flex items-center justify-center py-6">
          <Loader2 size={20} className="animate-spin text-slate-400" />
        </div>
      )}

      {stats && !error && (
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg bg-indigo-50 p-3">
            <div className="flex items-center gap-2 text-xs text-indigo-600">
              <Activity size={14} />
              وضعیت کلاستر
            </div>
            <div className={`mt-1 text-lg font-bold ${
              stats.clusterStatus === "green" ? "text-emerald-600" :
              stats.clusterStatus === "yellow" ? "text-amber-600" : "text-rose-600"
            }`}>
              {stats.clusterStatus === "green" ? "سالم" :
               stats.clusterStatus === "yellow" ? "هشدار" : "مشکل"}
            </div>
            <div className="mt-0.5 text-[10px] text-slate-500">
              {stats.nodeCount} گره
            </div>
          </div>

          <div className="rounded-lg bg-indigo-50 p-3">
            <div className="flex items-center gap-2 text-xs text-indigo-600">
              <Database size={14} />
              اسناد ایندکس شده
            </div>
            <div className="mt-1 text-lg font-bold text-slate-800">
              {stats.docCount.toLocaleString("fa-IR")}
            </div>
            <div className="mt-0.5 text-[10px] text-slate-500">
              سند
            </div>
          </div>

          <div className="rounded-lg bg-indigo-50 p-3">
            <div className="flex items-center gap-2 text-xs text-indigo-600">
              <HardDrive size={14} />
              حجم ایندکس
            </div>
            <div className="mt-1 text-lg font-bold text-slate-800">
              {stats.indexSize}
            </div>
            <div className="mt-0.5 text-[10px] text-slate-500">
              کل فضا
            </div>
          </div>
        </div>
      )}

      {stats && stats.indices.length > 0 && (
        <div className="mt-4">
          <h3 className="mb-2 text-xs font-medium text-slate-500">جزئیات ایندکس‌ها</h3>
          <div className="overflow-hidden rounded-lg border border-slate-200">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50">
                  <th className="px-3 py-2 text-right font-medium text-slate-600">نام ایندکس</th>
                  <th className="px-3 py-2 text-right font-medium text-slate-600">تعداد اسناد</th>
                  <th className="px-3 py-2 text-right font-medium text-slate-600">حجم</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stats.indices.map((idx) => (
                  <tr key={idx.name} className="hover:bg-slate-50">
                    <td className="px-3 py-2 font-medium text-slate-800">{idx.name}</td>
                    <td className="px-3 py-2 text-slate-600">{idx.docs.toLocaleString("fa-IR")}</td>
                    <td className="px-3 py-2 text-slate-600">{idx.size}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
