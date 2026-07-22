"use client"

import { useMemo, useState, useEffect } from "react"
import Image from "next/image"
import { toast } from "sonner"
import {
  Sparkles,
  Search,
  Calendar,
  Loader2,
  ImageIcon,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn, formatPrice, toPersianDigits } from "@/lib/utils"
import type { AdminProduct } from "@/lib/admin-types"
import { CATEGORY_LABEL } from "@/lib/admin-types"

const CATEGORIES = [
  { value: "projector", label: "ویدئو پروژکتور" },
  { value: "security", label: "امنیت و دوربین" },
  { value: "solar", label: "برق خورشیدی" },
  { value: "pc", label: "قطعات کامپیوتر" },
]

interface ScheduleForm {
  productId: string
  startAt: string
  endAt: string
  active: boolean
}

const EMPTY_SCHEDULE: ScheduleForm = {
  productId: "",
  startAt: "",
  endAt: "",
  active: true,
}

export function AdminFlashSales() {
  const [products, setProducts] = useState<AdminProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const [scheduleOpen, setScheduleOpen] = useState(false)
  const [schedule, setSchedule] = useState<ScheduleForm>(EMPTY_SCHEDULE)
  const [saving, setSaving] = useState(false)
  const [schedules, setSchedules] = useState<Record<string, ScheduleForm>>({})

  async function load() {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/products")
      const data = await res.json()
      const items = (data.products ?? []) as AdminProduct[]
      setProducts(items)

      const initial: Record<string, ScheduleForm> = {}
      for (const p of items) {
        if (p.flashSale) {
          initial[p.id] = {
            productId: p.id,
            startAt: new Date(Date.now() - 1000).toISOString().slice(0, 16),
            endAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
            active: true,
          }
        }
      }
      setSchedules(initial)
    } catch {
      toast.error("خطا در دریافت محصولات")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const id = setTimeout(() => load(), 0)
    return () => clearTimeout(id)
  }, [])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return products.filter((p) => {
      if (categoryFilter !== "all" && p.category !== categoryFilter) return false
      if (!q) return true
      return (
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.subCategory.toLowerCase().includes(q)
      )
    })
  }, [products, search, categoryFilter])

  function openSchedule(p: AdminProduct) {
    const existing = schedules[p.id]
    setSchedule(
      existing ?? {
        productId: p.id,
        startAt: "",
        endAt: "",
        active: p.flashSale,
      },
    )
    setScheduleOpen(true)
  }

  async function saveSchedule() {
    if (!schedule.productId) {
      toast.error("محصول انتخاب نشده")
      return
    }
    setSaving(true)
    try {
      const payload = {
        flashSale: schedule.active,
        flashSaleStartAt: schedule.startAt || null,
        flashSaleEndAt: schedule.endAt || null,
      }
      const res = await fetch(`/api/admin/products/${schedule.productId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => null)
        throw new Error(err?.error ?? "خطا در ذخیره برنامه")
      }
      setSchedules((prev) => ({ ...prev, [schedule.productId]: { ...schedule } }))
      setScheduleOpen(false)
      toast.success("برنامه تخفیف شگفت‌انگیز ذخیره شد")
      await load()
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("products-changed"))
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "خطا در ذخیره برنامه")
    } finally {
      setSaving(false)
    }
  }

  async function toggleFlashSale(p: AdminProduct, enabled: boolean) {
    const current = schedules[p.id]
    const next: ScheduleForm = {
      productId: p.id,
      startAt: enabled ? current?.startAt || new Date().toISOString().slice(0, 16) : current?.startAt || "",
      endAt: enabled ? current?.endAt || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 16) : current?.endAt || "",
      active: enabled,
    }
    setSchedule(next)
    setSaving(true)
    try {
      const res = await fetch(`/api/admin/products/${p.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ flashSale: enabled }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => null)
        throw new Error(err?.error ?? "خطا در به‌روزرسانی")
      }
      setSchedules((prev) => ({ ...prev, [p.id]: next }))
      toast.success(enabled ? "محصول به تخفیف شگفت‌انگیز اضافه شد" : "تخفیف شگفت‌انگیز حذف شد")
      await load()
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("products-changed"))
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "خطا در به‌روزرسانی")
    } finally {
      setSaving(false)
    }
  }

  const grouped = useMemo(() => {
    const map = new Map<string, AdminProduct[]>()
    for (const p of filtered) {
      const list = map.get(p.category) ?? []
      list.push(p)
      map.set(p.category, list)
    }
    return Array.from(map.entries())
  }, [filtered])

  function renderProductRow(p: AdminProduct) {
    const discountPercent = p.oldPrice && p.oldPrice > p.price ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100) : null
    const scheduleInfo = schedules[p.id]
    const scheduled = Boolean(scheduleInfo?.startAt || scheduleInfo?.endAt)

    return (
      <div key={p.id} className="flex items-center gap-3 rounded-lg border border-slate-100 bg-white p-3">
        <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-slate-50">
          {p.image ? (
            <Image
              src={p.image}
              alt={p.name}
              fill
              className="object-cover"
              sizes="40px"
              onError={(e) => {
                ;(e.currentTarget).style.display = "none"
              }}
            />
          ) : (
            <ImageIcon size={16} className="text-slate-300" />
          )}
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-slate-800">{p.name}</p>
          <p className="text-[10px] text-slate-500">
            {p.brand} • {CATEGORY_LABEL[p.category] ?? p.category}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-600">
            <span className="font-semibold text-violet-600">{formatPrice(p.price)}</span>
            {discountPercent && <span className="text-slate-400 line-through">{formatPrice(p.oldPrice!)}</span>}
            {discountPercent && <span className="text-rose-500">٪{toPersianDigits(discountPercent)} تخفیف</span>}
            {p.flashSale && (
              <Badge variant="secondary" className="bg-blue-50 text-blue-700">
                تخفیف شگفت‌انگیز
              </Badge>
            )}
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-2">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => openSchedule(p)}
            >
              <Calendar size={14} />
              برنامه‌ریزی
              {scheduled && !p.flashSale && <span className="size-1.5 rounded-full bg-amber-500" />}
            </Button>
            <Button
              variant={p.flashSale ? "default" : "outline"}
              size="sm"
              className={cn(p.flashSale && "bg-blue-600 text-white hover:bg-blue-700")}
              disabled={saving}
              onClick={() => toggleFlashSale(p, !p.flashSale)}
            >
              {p.flashSale ? "فعال" : "غیرفعال"}
            </Button>
          </div>
          <span className="text-[10px] text-slate-400">
            {scheduleInfo?.active === false && "غیرفعال برنامه"}
            {scheduleInfo?.active === true && "برنامه فعال"}
            {scheduleInfo?.active == null && "بدون برنامه"}
          </span>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <Card className="border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm text-slate-700">
            <Sparkles size={16} className="text-blue-600" />
            تخفیف‌های شگفت‌انگیز
          </CardTitle>
          <CardDescription className="text-xs text-slate-500">
            محصولات مربوط به این بخش را انتخاب و برنامه‌ریزی کنید.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="جستجوی محصول..."
                  className="pr-9"
                />
              </div>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="همه دسته‌ها" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">همه دسته‌ها</SelectItem>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c.value} value={c.value}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="text-[10px] text-slate-500">
              {loading ? "در حال بارگذاری..." : `${toPersianDigits(filtered.length)} محصول`}
            </div>
          </div>

          <div className="space-y-4">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-20 rounded-lg border border-slate-100 bg-slate-50" />
              ))
            ) : grouped.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-500">محصولی یافت نشد.</p>
            ) : (
              grouped.map(([category, items]) => (
                <div key={category} className="rounded-xl border border-slate-100 bg-slate-50/60 p-3">
                  <p className="mb-2 text-xs font-semibold text-slate-700">
                    {CATEGORY_LABEL[category] ?? category}
                  </p>
                  <div className="flex flex-col gap-2">
                    {items.map((p) => renderProductRow(p))}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      <Dialog open={scheduleOpen} onOpenChange={setScheduleOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-blue-700">برنامه‌ریزی تخفیف شگفت‌انگیز</DialogTitle>
            <DialogDescription>
              بازه زمانی این محصول را برای نمایش در بخش تخفیف شگفت‌انگیز تعیین کنید.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-3 py-2">
            <div className="flex items-center gap-2">
              <Switch
                id="flashSaleActive"
                checked={schedule.active}
                onCheckedChange={(v) => setSchedule({ ...schedule, active: v })}
              />
              <Label htmlFor="flashSaleActive" className="text-sm text-slate-700">
                نمایش در بخش تخفیف شگفت‌انگیز
              </Label>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-slate-600">شروع</Label>
                <Input
                  type="datetime-local"
                  value={schedule.startAt}
                  onChange={(e) => setSchedule({ ...schedule, startAt: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-slate-600">پایان</Label>
                <Input
                  type="datetime-local"
                  value={schedule.endAt}
                  onChange={(e) => setSchedule({ ...schedule, endAt: e.target.value })}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setScheduleOpen(false)} disabled={saving}>
              انصراف
            </Button>
            <Button onClick={saveSchedule} disabled={saving} className="bg-blue-600 text-white hover:bg-blue-700">
              {saving && <Loader2 size={16} className="animate-spin" />}
              ذخیره برنامه
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
