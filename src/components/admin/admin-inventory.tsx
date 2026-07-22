"use client"

import { useState, useEffect, useCallback } from "react"
import { Loader2, Plus, History, ArrowDownLeft, ArrowUpRight, Trash2 } from "lucide-react"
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
import { MOVEMENT_LABELS, type MovementRow, type MovementType } from "@/lib/inventory"

function toFa(n: number | string): string {
  return String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)])
}

interface ProductOption {
  id: string
  name: string
}

const TYPE_OPTIONS: { value: MovementType; label: string }[] = [
  { value: "in", label: MOVEMENT_LABELS.in },
  { value: "out", label: MOVEMENT_LABELS.out },
  { value: "return", label: MOVEMENT_LABELS.return },
  { value: "waste", label: MOVEMENT_LABELS.waste },
  { value: "adjust", label: MOVEMENT_LABELS.adjust },
]

const TYPE_STYLES: Record<MovementType, string> = {
  in: "text-emerald-700 bg-emerald-50",
  out: "text-rose-700 bg-rose-50",
  return: "text-sky-700 bg-sky-50",
  waste: "text-amber-700 bg-amber-50",
  adjust: "text-violet-700 bg-violet-50",
}

export function AdminInventory() {
  const [products, setProducts] = useState<ProductOption[]>([])
  const [movements, setMovements] = useState<MovementRow[]>([])
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const [filterProduct, setFilterProduct] = useState("")
  const [filterType, setFilterType] = useState("")
  const [filterFrom, setFilterFrom] = useState("")
  const [filterTo, setFilterTo] = useState("")

  const [formProduct, setFormProduct] = useState("")
  const [formType, setFormType] = useState<MovementType>("in")
  const [formQty, setFormQty] = useState("")
  const [formNewStock, setFormNewStock] = useState("")
  const [formRef, setFormRef] = useState("")
  const [formNote, setFormNote] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [msg, setMsg] = useState<string | null>(null)

  const loadProducts = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/products?limit=1000")
      const data = await res.json()
      if (Array.isArray(data.products)) {
        setProducts(
          data.products.map((p: any) => ({ id: p.id, name: p.name })),
        )
      }
    } catch {
      /* ignore */
    }
  }, [])

  const loadMovements = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams()
      if (filterProduct) params.set("productId", filterProduct)
      if (filterType) params.set("type", filterType)
      if (filterFrom) params.set("from", new Date(filterFrom).toISOString())
      if (filterTo) params.set("to", new Date(filterTo + "T23:59:59").toISOString())
      params.set("limit", "200")
      const res = await fetch(`/api/admin/inventory/movements?${params.toString()}`)
      const data = await res.json()
      if (data.error) setError(data.error)
      else setMovements(data.movements || [])
    } catch {
      setError("خطا در بارگذاری گردش کالا")
    } finally {
      setLoading(false)
    }
  }, [filterProduct, filterType, filterFrom, filterTo])

  useEffect(() => {
    const id = setTimeout(() => loadProducts(), 0)
    return () => clearTimeout(id)
  }, [loadProducts])

  useEffect(() => {
    const id = setTimeout(() => loadMovements(), 0)
    return () => clearTimeout(id)
  }, [loadMovements])

  async function handleSubmit(e: React.FormEvent) {    e.preventDefault()
    setError(null)
    setMsg(null)
    if (!formProduct) {
      setError("انتخاب محصول الزامی است")
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch("/api/admin/inventory/movements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: formProduct,
          type: formType,
          quantity: formType === "adjust" ? undefined : Number(formQty),
          newStock: formType === "adjust" ? Number(formNewStock) : undefined,
          reference: formRef || null,
          note: formNote || null,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "خطا در ثبت")
      setMsg("گردش کالا با موفقیت ثبت شد")
      setFormQty("")
      setFormNewStock("")
      setFormRef("")
      setFormNote("")
      loadMovements()
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در ثبت")
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDeleteMovement(id: string) {
    if (!window.confirm("آیا از حذف این حرکت گردش کالا اطمینان دارید؟")) return
    setError(null)
    try {
      const res = await fetch(`/api/admin/inventory/movements/${id}`, { method: "DELETE" })
      if (!res.ok) throw new Error("خطا در حذف حرکت")
      setMsg("حرکت با موفقیت حذف شد")
      loadMovements()
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در حذف حرکت")
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <Card className="border-slate-200 shadow-sm lg:col-span-1">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm text-slate-700">
            <Plus size={16} className="text-violet-600" />
            ثبت حرکت جدید
          </CardTitle>
          <CardDescription className="text-xs">
            ورود، خروج، مرجوعی، ضایعات یا تعدیل موجودی
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs text-slate-600">محصول</Label>
              <select
                value={formProduct}
                onChange={(e) => setFormProduct(e.target.value)}
                className="h-9 rounded-md border border-slate-200 bg-white px-2 text-sm"
              >
                <option value="">انتخاب محصول...</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label className="text-xs text-slate-600">نوع حرکت</Label>
              <select
                value={formType}
                onChange={(e) => setFormType(e.target.value as MovementType)}
                className="h-9 rounded-md border border-slate-200 bg-white px-2 text-sm"
              >
                {TYPE_OPTIONS.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            {formType === "adjust" ? (
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-slate-600">موجودی جدید (شمارش فیزیکی)</Label>
                <Input
                  type="number"
                  min={0}
                  value={formNewStock}
                  onChange={(e) => setFormNewStock(e.target.value)}
                  placeholder="مثلاً ۱۲"
                />
              </div>
            ) : (
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-slate-600">تعداد</Label>
                <Input
                  type="number"
                  min={1}
                  value={formQty}
                  onChange={(e) => setFormQty(e.target.value)}
                  placeholder="مثلاً ۵"
                />
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <Label className="text-xs text-slate-600">مرجع (اختیاری)</Label>
              <Input
                value={formRef}
                onChange={(e) => setFormRef(e.target.value)}
                placeholder="شماره سفارش / فاکتور"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label className="text-xs text-slate-600">توضیحات (اختیاری)</Label>
              <Input
                value={formNote}
                onChange={(e) => setFormNote(e.target.value)}
                placeholder="علت حرکت"
              />
            </div>

            {error && <p className="text-xs text-rose-600">{error}</p>}
            {msg && <p className="text-xs text-emerald-600">{msg}</p>}

            <Button
              type="submit"
              disabled={submitting}
              className="bg-violet-600 text-white hover:bg-violet-700"
            >
              {submitting && <Loader2 size={14} className="animate-spin" />}
              ثبت حرکت
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="border-slate-200 shadow-sm lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm text-slate-700">
            <History size={16} className="text-violet-600" />
            دفترچه گردش کالا
          </CardTitle>
          <CardDescription className="text-xs">
            تاریخچه ورود، خروج، مرجوعی و تعدیلات هر محصول
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div className="flex flex-col gap-1">
              <Label className="text-[10px] text-slate-500">محصول</Label>
              <select
                value={filterProduct}
                onChange={(e) => setFilterProduct(e.target.value)}
                className="h-8 rounded-md border border-slate-200 bg-white px-1 text-xs"
              >
                <option value="">همه</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <Label className="text-[10px] text-slate-500">نوع</Label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="h-8 rounded-md border border-slate-200 bg-white px-1 text-xs"
              >
                <option value="">همه</option>
                {TYPE_OPTIONS.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <Label className="text-[10px] text-slate-500">از تاریخ</Label>
              <Input
                type="date"
                value={filterFrom}
                onChange={(e) => setFilterFrom(e.target.value)}
                className="h-8 text-xs"
              />
            </div>
            <div className="flex flex-col gap-1">
              <Label className="text-[10px] text-slate-500">تا تاریخ</Label>
              <Input
                type="date"
                value={filterTo}
                onChange={(e) => setFilterTo(e.target.value)}
                className="h-8 text-xs"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-slate-100">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="p-2 font-medium">تاریخ</th>
                  <th className="p-2 font-medium">محصول</th>
                  <th className="p-2 font-medium">نوع</th>
                   <th className="p-2 font-medium">تعداد</th>
                   <th className="p-2 font-medium">موجودی بعد</th>
                   <th className="p-2 font-medium">مرجع</th>
                   <th className="p-2 font-medium">عملیات</th>
                 </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-slate-400">
                      <Loader2 size={18} className="mx-auto animate-spin" />
                    </td>
                  </tr>
                )}
                {!loading && movements.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-slate-400">
                      موردی یافت نشد
                    </td>
                  </tr>
                )}
                {!loading &&
                  movements.map((m) => (
                    <tr key={m.id} className="border-t border-slate-100">
                      <td className="p-2 text-slate-500">
                        {toFa(new Date(m.created_at).toLocaleString("fa-IR"))}
                      </td>
                      <td className="p-2 text-slate-700">
                        {m.product?.name || m.product_id}
                      </td>
                      <td className="p-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium ${TYPE_STYLES[m.type]}`}
                        >
                          {m.type === "in" || m.type === "return" ? (
                            <ArrowDownLeft size={11} />
                          ) : (
                            <ArrowUpRight size={11} />
                          )}
                          {MOVEMENT_LABELS[m.type]}
                        </span>
                      </td>
                      <td
                        className={`p-2 font-medium ${
                          m.type === "out" || m.type === "waste"
                            ? "text-rose-600"
                            : "text-emerald-600"
                        }`}
                      >
                        {m.type === "out" || m.type === "waste" ? "-" : "+"}
                        {toFa(m.quantity)}
                      </td>
                       <td className="p-2 text-slate-700">{toFa(m.balance_after)}</td>
                       <td className="p-2 text-slate-500">{m.reference || "—"}</td>
                       <td className="p-2">
                         <button
                           type="button"
                           onClick={() => handleDeleteMovement(m.id)}
                           className="flex size-7 items-center justify-center rounded text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                           title="حذف حرکت"
                         >
                           <Trash2 size={13} />
                         </button>
                       </td>
                     </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
