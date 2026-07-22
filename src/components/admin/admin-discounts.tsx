"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Plus, Trash2, Tag, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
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
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { formatPrice, toPersianDigits } from "@/lib/utils"

interface Discount {
  id: string
  code: string
  type: "percent" | "flat"
  value: number
  minPurchase: number
  usageLimit: number
  usedCount: number
  active: boolean
}

export function AdminDiscounts() {
  const [discounts, setDiscounts] = useState<Discount[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [code, setCode] = useState("")
  const [type, setType] = useState<"percent" | "flat">("percent")
  const [value, setValue] = useState("")
  const [minPurchase, setMinPurchase] = useState("")
  const [usageLimit, setUsageLimit] = useState("100")
  const [saving, setSaving] = useState(false)

  async function load() {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/discounts")
      const data = await res.json()
      setDiscounts(data.discounts ?? [])
    } catch {
      toast.error("خطا در دریافت تخفیف‌ها")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const id = setTimeout(() => load(), 0)
    return () => clearTimeout(id)
  }, [])

  async function handleAdd() {
    if (!code.trim() || !value || Number(value) <= 0) {
      toast.error("کد تخفیف و مقدار را وارد کنید")
      return
    }
    setSaving(true)
    try {
      const res = await fetch("/api/admin/discounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          type,
          value: Number(value),
          minPurchase: Number(minPurchase) || 0,
          usageLimit: Number(usageLimit) || 0,
          active: true,
        }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => null)
        throw new Error(err?.error ?? "خطا در ایجاد تخفیف")
      }
      toast.success("تخفیف با موفقیت اضافه شد")
      setCode("")
      setValue("")
      setMinPurchase("")
      setUsageLimit("100")
      setShowForm(false)
      await load()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "خطا در ذخیره")
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    try {
      const res = await fetch(`/api/admin/discounts/${id}`, { method: "DELETE" })
      if (!res.ok) {
        const err = await res.json().catch(() => null)
        throw new Error(err?.error ?? "خطا در حذف تخفیف")
      }
      toast.success("تخفیف حذف شد")
      await load()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "خطا در حذف تخفیف")
    }
  }

  async function toggleActive(id: string, current: boolean) {
    try {
      const res = await fetch(`/api/admin/discounts/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !current }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => null)
        throw new Error(err?.error ?? "خطا در به‌روزرسانی")
      }
      await load()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "خطا در به‌روزرسانی")
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <Tag size={16} className="text-violet-600" />
          کدهای تخفیف
        </h2>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="bg-violet-600 text-white hover:bg-violet-700"
          size="sm"
        >
          <Plus size={14} />
          افزودن تخفیف
        </Button>
      </div>

      {showForm && (
        <Card className="border-violet-200">
          <CardContent className="p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
              <div className="flex flex-col gap-1">
                <Label className="text-xs">کد تخفیف</Label>
                <Input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="WELCOME" dir="ltr" />
              </div>
              <div className="flex flex-col gap-1">
                <Label className="text-xs">نوع</Label>
                <Select value={type} onValueChange={(v) => setType(v as "percent" | "flat")}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percent">درصد</SelectItem>
                    <SelectItem value="flat">مبلغ ثابت</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1">
                <Label className="text-xs">{type === "percent" ? "درصد" : "مبلغ (تومان)"}</Label>
                <Input type="number" value={value} onChange={(e) => setValue(e.target.value)} dir="ltr" />
              </div>
              <div className="flex flex-col gap-1">
                <Label className="text-xs">حداقل خرید</Label>
                <Input type="number" value={minPurchase} onChange={(e) => setMinPurchase(e.target.value)} placeholder="0" dir="ltr" />
              </div>
              <div className="flex flex-col gap-1">
                <Label className="text-xs">محدودیت استفاده</Label>
                <Input type="number" value={usageLimit} onChange={(e) => setUsageLimit(e.target.value)} dir="ltr" />
              </div>
            </div>
            <div className="mt-3 flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowForm(false)}>انصراف</Button>
              <Button size="sm" onClick={handleAdd} disabled={saving} className="bg-violet-600 text-white hover:bg-violet-700">
                {saving && <Loader2 size={14} className="animate-spin" />}
                ذخیره
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="overflow-hidden border-slate-200 shadow-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50/80">
                <TableHead>کد</TableHead>
                <TableHead>نوع</TableHead>
                <TableHead>مقدار</TableHead>
                <TableHead className="hidden sm:table-cell">حداقل خرید</TableHead>
                <TableHead className="text-center">مصرف شده</TableHead>
                <TableHead className="text-center">وضعیت</TableHead>
                <TableHead className="text-center">عملیات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-8 text-center text-sm text-slate-500">
                    در حال بارگذاری...
                  </TableCell>
                </TableRow>
              ) : discounts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-8 text-center text-sm text-slate-500">
                    هیچ کد تخفیفی یافت نشد.
                  </TableCell>
                </TableRow>
              ) : (
                discounts.map((d) => (
                  <TableRow key={d.id} className="text-sm">
                    <TableCell>
                      <Badge variant="outline" className="font-mono text-xs">{d.code}</Badge>
                    </TableCell>
                    <TableCell>{d.type === "percent" ? "درصد" : "مبلغ ثابت"}</TableCell>
                    <TableCell className="font-semibold text-slate-800">
                      {d.type === "percent" ? `${toPersianDigits(d.value)}%` : formatPrice(d.value)}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell text-slate-500">
                      {d.minPurchase ? formatPrice(d.minPurchase) : "—"}
                    </TableCell>
                    <TableCell className="text-center text-slate-500">
                      {toPersianDigits(d.usedCount)}/{toPersianDigits(d.usageLimit)}
                    </TableCell>
                    <TableCell className="text-center">
                      <Switch checked={d.active} onCheckedChange={() => toggleActive(d.id, d.active)} />
                    </TableCell>
                    <TableCell className="text-center">
                      <Button variant="ghost" size="icon" className="size-8 text-slate-500 hover:text-rose-600" onClick={() => handleDelete(d.id)}>
                        <Trash2 size={14} />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
