"use client"

import { useEffect, useMemo, useState } from "react"
import Image from "next/image"
import { toast } from "sonner"
import Link from "next/link"
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Package,
  Loader2,
  ImageIcon,
  Timer,
  ExternalLink,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { ExcelImport } from "@/components/admin/excel-import"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { cn, formatPrice, toPersianDigits } from "@/lib/utils"
import type { AdminProduct } from "@/lib/admin-types"
import { CATEGORY_LABEL } from "@/lib/admin-types"

const CATEGORIES = [
  { value: "projector", label: "ویدئو پروژکتور" },
  { value: "security", label: "امنیت و دوربین" },
  { value: "solar", label: "برق خورشیدی" },
  { value: "pc", label: "قطعات کامپیوتر" },
]

const BADGES = [
  { value: "none", label: "بدون نشان" },
  { value: "پرفروش", label: "پرفروش" },
  { value: "جدید", label: "جدید" },
  { value: "تخفیف", label: "تخفیف" },
]

interface FormState {
  id?: string
  name: string
  nameEn: string
  brand: string
  category: string
  subCategory: string
  price: string
  costPrice: string
  oldPrice: string
  stock: string
  badge: string
  shortDesc: string
  description: string
  image: string
  bestSeller: boolean
  isNew: boolean
  featured: boolean
  flashSale: boolean
}

interface ScheduleState {
  startAt: string
  endAt: string
}

const EMPTY_FORM: FormState = {
  name: "",
  nameEn: "",
  brand: "",
  category: "projector",
  subCategory: "",
  price: "",
  costPrice: "",
  oldPrice: "",
  stock: "",
  badge: "none",
  shortDesc: "",
  description: "",
  image: "/images/products/",
  bestSeller: false,
  isNew: false,
  featured: false,
  flashSale: false,
}

const EMPTY_SCHEDULE: ScheduleState = {
  startAt: "",
  endAt: "",
}

// Clean product name for compact display in the admin table.
// Keeps the data untouched; just trims the descriptive suffix (e.g. specs
// after "با", commas, pipes) and caps the word count.
function shortProductName(name: string): string {
  const base = name.split(/ با |،|,| \| |—| - /)[0].trim()
  const words = base.split(/\s+/).filter(Boolean)
  return words.length > 8 ? words.slice(0, 8).join(" ") : base
}

export function AdminProducts() {
  const [products, setProducts] = useState<AdminProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [schedule, setSchedule] = useState<{ startAt: string; endAt: string }>({ startAt: "", endAt: "" })
  const [scheduleOpen, setScheduleOpen] = useState(false)
  const [scheduleSaving, setScheduleSaving] = useState(false)

  async function load() {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/products")
      const data = await res.json()
      setProducts(data.products ?? [])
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
        p.nameEn.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.subCategory.toLowerCase().includes(q)
      )
    })
  }, [products, search, categoryFilter])

  function openCreate() {
    setForm(EMPTY_FORM)
    setFormOpen(true)
  }

  function openEdit(p: AdminProduct) {
    setForm({
      id: p.id,
      name: p.name,
      nameEn: p.nameEn,
      brand: p.brand,
      category: p.category,
      subCategory: p.subCategory,
      price: String(p.price),
      costPrice: p.costPrice ? String(p.costPrice) : "",
      oldPrice: p.oldPrice ? String(p.oldPrice) : "",
      stock: String(p.stock),
      badge: p.badge ?? "none",
      shortDesc: p.shortDesc,
      description: p.description,
      image: p.image ?? "/images/products/",
      bestSeller: p.bestSeller,
      isNew: p.isNew,
      featured: p.featured,
      flashSale: p.flashSale ?? false,
    })
    setFormOpen(true)
  }

  async function save() {
    // Validate required
    if (!form.name.trim() || !form.brand.trim() || !form.category.trim()) {
      toast.error("نام، برند و دسته‌بندی الزامی است")
      return
    }
    if (!form.price || Number(form.price) <= 0) {
      toast.error("قیمت معتبر وارد کنید")
      return
    }

    setSaving(true)
    try {
      const payload = {
        name: form.name,
        nameEn: form.nameEn,
        brand: form.brand,
        category: form.category,
        subCategory: form.subCategory,
        price: Number(form.price),
        costPrice: form.costPrice ? Number(form.costPrice) : null,
        oldPrice: form.oldPrice ? Number(form.oldPrice) : null,
        stock: Number(form.stock) || 0,
        badge: form.badge === "none" ? null : form.badge,
        shortDesc: form.shortDesc,
        description: form.description,
        image: form.image || null,
        bestSeller: form.bestSeller,
        isNew: form.isNew,
        featured: form.featured,
        flashSale: form.flashSale,
      }

      const url = form.id
        ? `/api/admin/products/${form.id}`
        : "/api/admin/products"
      const method = form.id ? "PUT" : "POST"
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => null)
        throw new Error(err?.error ?? "خطا در ذخیره محصول")
      }

      toast.success(form.id ? "محصول به‌روزرسانی شد" : "محصول ایجاد شد")
      setFormOpen(false)
      await load()
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("products-changed"))
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "خطا در ذخیره محصول")
    } finally {
      setSaving(false)
    }
  }

  async function confirmDelete() {
    if (!deleteId) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/admin/products/${deleteId}`, {
        method: "DELETE",
      })
      if (!res.ok) {
        const err = await res.json().catch(() => null)
        throw new Error(err?.error ?? "خطا در حذف محصول")
      }
      toast.success("محصول حذف شد")
      setDeleteId(null)
      await load()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "خطا در حذف محصول")
    } finally {
      setDeleting(false)
    }
  }

  function countdownLabel(endAt?: string) {
    if (!endAt) return "زمان پایان تعریف نشده"
    const target = new Date(endAt).getTime()
    if (Number.isNaN(target)) return "زمان نامعتبر"
    // eslint-disable-next-line react-hooks/purity
    const diff = target - Date.now()
    if (diff <= 0) return "پایان یافته"
    const totalSec = Math.floor(diff / 1000)
    const d = Math.floor(totalSec / 86400)
    const h = Math.floor((totalSec % 86400) / 3600)
    const m = Math.floor((totalSec % 3600) / 60)
    const s = totalSec % 60
    const pad = (v: number) => String(v).padStart(2, "0")
    return `${d > 0 ? `${toPersianDigits(d)} روز ` : ""}${toPersianDigits(pad(h))}:${toPersianDigits(pad(m))}:${toPersianDigits(pad(s))}`
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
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
        <Button
          onClick={openCreate}
          className="bg-violet-600 text-white hover:bg-violet-700"
        >
          <Plus size={16} />
          افزودن محصول جدید
        </Button>
        <ExcelImport
          endpoint="/api/admin/products/import"
          templateName="محصولات"
          label="بارگذاری اکسل"
          templateDownloadUrl="/templates/products-template.xlsx"
        />
      </div>

      {/* Table */}
      <Card className="overflow-hidden border-slate-200 shadow-sm">
        <CardHeader className="border-b bg-slate-50/60 py-3">
          <CardTitle className="flex items-center justify-between text-sm text-slate-700">
            <span className="flex items-center gap-2">
              <Package size={16} className="text-violet-600" />
              محصولات
            </span>
            <span className="text-xs text-slate-500">
              {toPersianDigits(filtered.length)} مورد
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="max-h-[60vh] overflow-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/80 hover:bg-slate-50/80">
                  <TableHead className="w-12 text-center">تصویر</TableHead>
                  <TableHead>نام محصول</TableHead>
                  <TableHead className="hidden md:table-cell">برند</TableHead>
                  <TableHead className="hidden sm:table-cell">دسته</TableHead>
                  <TableHead className="text-right">قیمت</TableHead>
                  <TableHead className="hidden lg:table-cell text-right">سود</TableHead>
                  <TableHead className="text-center">موجودی</TableHead>
                  <TableHead className="text-center">عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 6 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={8}>
                        <Skeleton className="h-10 w-full" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={8}
                      className="py-10 text-center text-sm text-slate-500"
                    >
                      محصولی یافت نشد.
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((p) => (
                    <TableRow key={p.id} className="text-sm">
                      <TableCell className="text-center">
                        <div className="relative flex size-10 items-center justify-center overflow-hidden rounded-md border bg-slate-50">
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
                      </TableCell>
                      <TableCell>
                        <span
                          className="font-medium text-slate-800"
                          title={p.name}
                        >
                          {shortProductName(p.name)}
                        </span>
                      </TableCell>
                      <TableCell className="hidden text-slate-600 md:table-cell">
                        {p.brand}
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <span className="text-slate-600">
                          {CATEGORY_LABEL[p.category] ?? p.category}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-800">
                            {formatPrice(p.price)}
                          </span>
                          {p.oldPrice && (
                            <span className="text-xs text-slate-400 line-through">
                              {formatPrice(p.oldPrice)}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-right">
                        {p.costPrice ? (
                          <div className="flex flex-col">
                            <span className="font-semibold text-violet-600">
                              {formatPrice(p.price - p.costPrice)}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {toPersianDigits(Math.round(((p.price - p.costPrice) / p.costPrice) * 100))}%
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          variant={
                            p.stock === 0
                              ? "destructive"
                              : p.stock < 5
                                ? "secondary"
                                : "outline"
                          }
                          className="text-[10px]"
                        >
                          {toPersianDigits(p.stock)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-center gap-1">
                          {(p as any).slug && (
                            <Link href={`/products/${(p as any).slug}`} target="_blank">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="size-8 text-slate-500 hover:text-emerald-600"
                                aria-label="مشاهده در سایت"
                              >
                                <ExternalLink size={15} />
                              </Button>
                            </Link>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 text-slate-500 hover:text-violet-600"
                            onClick={() => openEdit(p)}
                            aria-label="ویرایش"
                          >
                            <Pencil size={15} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 text-slate-500 hover:text-rose-600"
                            onClick={() => setDeleteId(p.id)}
                            aria-label="حذف"
                          >
                            <Trash2 size={15} />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Product Form Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-violet-800">
              {form.id ? "ویرایش محصول" : "افزودن محصول جدید"}
            </DialogTitle>
            <DialogDescription>
              اطلاعات محصول را وارد کنید. فیلدهای ستاره‌دار الزامی هستند.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 gap-4 py-2 sm:grid-cols-2">
            <Field label="نام محصول *" className="sm:col-span-2">
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="مثلاً: پروژکتور اپسون EB-FH52"
              />
            </Field>
            <Field label="نام انگلیسی">
              <Input
                value={form.nameEn}
                onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                placeholder="Epson EB-FH52"
                dir="ltr"
              />
            </Field>
            <Field label="برند *">
              <Input
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                placeholder="Epson"
                dir="ltr"
              />
            </Field>
            <Field label="دسته‌بندی *">
              <Select
                value={form.category}
                onValueChange={(v) => setForm({ ...form, category: v })}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                    <SelectItem key={c.value} value={c.value}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="زیردسته">
              <Input
                value={form.subCategory}
                onChange={(e) =>
                  setForm({ ...form, subCategory: e.target.value })
                }
                placeholder="مثلاً: پروژکتور"
              />
            </Field>
            <Field label="قیمت (تومان) *">
              <Input
                type="number"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="38500000"
                dir="ltr"
              />
            </Field>
            <Field label="قیمت تمام شده (تومان)">
              <Input
                type="number"
                value={form.costPrice}
                onChange={(e) => setForm({ ...form, costPrice: e.target.value })}
                placeholder="30000000"
                dir="ltr"
              />
            </Field>
            <Field label="قیمت قبلی (اختیاری)">
              <Input
                type="number"
                value={form.oldPrice}
                onChange={(e) => setForm({ ...form, oldPrice: e.target.value })}
                placeholder="42000000"
                dir="ltr"
              />
            </Field>
            <Field label="موجودی">
              <Input
                type="number"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                placeholder="10"
                dir="ltr"
              />
            </Field>
            <Field label="نشان محصول">
              <Select
                value={form.badge}
                onValueChange={(v) => setForm({ ...form, badge: v })}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                  <SelectContent>
                    {BADGES.map((b) => (
                    <SelectItem key={b.value} value={b.value}>
                      {b.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="مسیر تصویر" className="sm:col-span-2">
              <Input
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                placeholder="/images/products/p1.png"
                dir="ltr"
              />
            </Field>
            <Field label="توضیح کوتاه" className="sm:col-span-2">
              <Input
                value={form.shortDesc}
                onChange={(e) => setForm({ ...form, shortDesc: e.target.value })}
                placeholder="توضیح مختصر محصول"
              />
            </Field>
            <Field label="توضیحات کامل" className="sm:col-span-2">
              <Textarea
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                rows={3}
                placeholder="توضیحات کامل محصول..."
              />
            </Field>

            <div className="sm:col-span-2 grid grid-cols-3 gap-3 rounded-lg border border-slate-100 bg-slate-50/50 p-3">
               <div className="flex items-center justify-between gap-2">
                 <Label htmlFor="bestSeller" className="text-sm">
                   پرفروش
                 </Label>
                 <Switch
                   id="bestSeller"
                   checked={form.bestSeller}
                   onCheckedChange={(v) => setForm({ ...form, bestSeller: v })}
                 />
               </div>
               <div className="flex items-center justify-between gap-2">
                 <Label htmlFor="isNew" className="text-sm">
                   محصول جدید
                 </Label>
                 <Switch
                   id="isNew"
                   checked={form.isNew}
                   onCheckedChange={(v) => setForm({ ...form, isNew: v })}
                 />
               </div>
               <div className="flex items-center justify-between gap-2">
                 <Label htmlFor="featured" className="text-sm">
                   محصول ویژه
                 </Label>
                 <Switch
                   id="featured"
                   checked={form.featured}
                   onCheckedChange={(v) => setForm({ ...form, featured: v })}
                 />
               </div>
               <div className="flex items-center justify-between gap-2">
                 <Label htmlFor="flashSale" className="text-sm">
                   تخفیف شگفت‌انگیز
                 </Label>
                 <Switch
                   id="flashSale"
                   checked={form.flashSale}
                   onCheckedChange={(v) => setForm({ ...form, flashSale: v })}
                 />
               </div>
             </div>
          </div>

          <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-slate-700">تخفیف شگفت‌انگیز</p>
                <p className="text-[11px] text-slate-500">برای این محصول شگفت‌انگیز تعریف کنید.</p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setScheduleOpen(true)}
                className="gap-1.5"
              >
                <Timer size={14} />
                {form.flashSale ? "ویرایش برنامه" : "افزودن برنامه"}
              </Button>
            </div>
            {(schedule.startAt || schedule.endAt) && (
              <p className="mt-2 text-[11px] text-slate-600">تایمر: {countdownLabel(schedule.endAt)}</p>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setFormOpen(false)}
              disabled={saving}
            >
              انصراف
            </Button>
            <Button
              onClick={save}
              disabled={saving}
              className="bg-violet-600 text-white hover:bg-violet-700"
            >
              {saving && <Loader2 size={16} className="animate-spin" />}
              {form.id ? "ذخیره تغییرات" : "ایجاد محصول"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={scheduleOpen} onOpenChange={setScheduleOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-blue-700">برنامه‌ریزی تخفیف شگفت‌انگیز</DialogTitle>
            <DialogDescription>
              برای محصول انتخابی بازه زمانی را تعیین کنید. لازم است محصول قبلاً ذخیره شده باشد.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-3 py-2">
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
            <div className="rounded border border-slate-100 bg-slate-50 p-3 text-xs text-slate-600">
              {schedule.endAt ? (
                <span>تایمر: {countdownLabel(schedule.endAt)}</span>
              ) : (
                <span>زمان پایان تعریف نشده.</span>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setScheduleOpen(false)} disabled={scheduleSaving}>
              انصراف
            </Button>
            <Button
              onClick={async () => {
                if (!form.id) {
                  toast.error("ابتدا محصول را ذخیره کنید")
                  return
                }
                setScheduleSaving(true)
                try {
                  const res = await fetch(`/api/admin/products/${form.id}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      flashSale: true,
                      flashSaleStartAt: schedule.startAt || null,
                      flashSaleEndAt: schedule.endAt || null,
                    }),
                  })
                  if (!res.ok) {
                    const err = await res.json().catch(() => null)
                    throw new Error(err?.error ?? "خطا در ذخیره برنامه")
                  }
                  setForm((prev) => ({ ...prev, flashSale: true }))
                  toast.success("برنامه تخفیف شگفت‌انگیز ذخیره شد")
                  setScheduleOpen(false)
                  await load()
                } catch (e) {
                  toast.error(e instanceof Error ? e.message : "خطا در ذخیره برنامه")
                } finally {
                  setScheduleSaving(false)
                }
              }}
              disabled={scheduleSaving}
              className="bg-blue-600 text-white hover:bg-blue-700"
            >
              {scheduleSaving && <Loader2 size={16} className="animate-spin" />}
              ذخیره برنامه
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <AlertDialog
        open={Boolean(deleteId)}
        onOpenChange={(o) => !o && setDeleteId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>حذف محصول</AlertDialogTitle>
            <AlertDialogDescription>
              آیا از حذف این محصول مطمئن هستید؟ این عمل قابل بازگشت نیست.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>انصراف</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={deleting}
              className="bg-rose-600 text-white hover:bg-rose-700"
            >
              {deleting && <Loader2 size={16} className="animate-spin" />}
              حذف
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

function Field({
  label,
  children,
  className,
}: {
  label: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label className="text-xs font-medium text-slate-600">{label}</Label>
      {children}
    </div>
  )
}
