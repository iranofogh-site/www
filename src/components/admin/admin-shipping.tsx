"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Truck, Plus, Trash2, Loader2, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatPrice } from "@/lib/utils"

interface ShippingMethod {
  id: string
  name: string
  cost: number
  freeThreshold: number
  estimatedDays: string
  active: boolean
}

export function AdminShipping() {
  const [methods, setMethods] = useState<ShippingMethod[]>([])
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/shipping")
      const data = await res.json()
      setMethods(data.methods ?? [])
    } catch {
      toast.error("خطا در دریافت روش‌های ارسال")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const id = setTimeout(() => load(), 0)
    return () => clearTimeout(id)
  }, [])

  function update(id: string, patch: Partial<ShippingMethod>) {
    setMethods((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)))
  }

  async function saveRow(id: string) {
    const m = methods.find((x) => x.id === id)
    if (!m) return
    setSavingId(id)
    try {
      const res = await fetch(`/api/admin/shipping/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: m.name,
          cost: m.cost,
          freeThreshold: m.freeThreshold,
          estimatedDays: m.estimatedDays,
          active: m.active,
        }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => null)
        throw new Error(err?.error ?? "خطا در به‌روزرسانی")
      }
      toast.success("روش ارسال ذخیره شد")
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "خطا در ذخیره")
    } finally {
      setSavingId(null)
    }
  }

  async function handleDelete(id: string) {
    try {
      const res = await fetch(`/api/admin/shipping/${id}`, { method: "DELETE" })
      if (!res.ok) {
        const err = await res.json().catch(() => null)
        throw new Error(err?.error ?? "خطا در حذف")
      }
      toast.success("روش ارسال حذف شد")
      await load()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "خطا در حذف")
    }
  }

  async function handleAdd() {
    setSavingId("new")
    try {
      const res = await fetch("/api/admin/shipping", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "روش جدید",
          cost: 0,
          freeThreshold: 0,
          estimatedDays: "۱-۳ روز",
          active: true,
        }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => null)
        throw new Error(err?.error ?? "خطا در ایجاد")
      }
      await load()
      toast.success("روش ارسال اضافه شد")
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "خطا در ایجاد")
    } finally {
      setSavingId(null)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <Truck size={16} className="text-violet-600" />
          مدیریت هزینه‌های ارسال
        </h2>
        <Button onClick={handleAdd} disabled={savingId === "new"} className="bg-violet-600 text-white hover:bg-violet-700" size="sm">
          {savingId === "new" ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
          افزودن روش
        </Button>
      </div>

      <Card className="overflow-hidden border-slate-200 shadow-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50/80">
                <TableHead>روش ارسال</TableHead>
                <TableHead className="text-right">هزینه (تومان)</TableHead>
                <TableHead className="text-right hidden sm:table-cell">ارسال رایگان از</TableHead>
                <TableHead className="hidden md:table-cell">زمان تخمینی</TableHead>
                <TableHead className="text-center">ذخیره</TableHead>
                <TableHead className="text-center">عملیات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-sm text-slate-500">
                    در حال بارگذاری...
                  </TableCell>
                </TableRow>
              ) : methods.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-sm text-slate-500">
                    هیچ روش ارسالی یافت نشد.
                  </TableCell>
                </TableRow>
              ) : (
                methods.map((m) => (
                  <TableRow key={m.id} className="text-sm">
                    <TableCell>
                      <Input
                        value={m.name}
                        onChange={(e) => update(m.id, { name: e.target.value })}
                        className="h-8 text-xs"
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <Input
                        type="number"
                        value={m.cost}
                        onChange={(e) => update(m.id, { cost: Number(e.target.value) })}
                        className="h-8 text-xs"
                        dir="ltr"
                      />
                    </TableCell>
                    <TableCell className="text-right hidden sm:table-cell">
                      <Input
                        type="number"
                        value={m.freeThreshold}
                        onChange={(e) => update(m.id, { freeThreshold: Number(e.target.value) })}
                        className="h-8 text-xs"
                        dir="ltr"
                      />
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <Input
                        value={m.estimatedDays}
                        onChange={(e) => update(m.id, { estimatedDays: e.target.value })}
                        className="h-8 text-xs"
                      />
                    </TableCell>
                    <TableCell className="text-center">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 text-xs"
                        onClick={() => saveRow(m.id)}
                        disabled={savingId === m.id}
                      >
                        {savingId === m.id ? <Loader2 size={12} className="animate-spin" /> : <Save size={14} />}
                      </Button>
                    </TableCell>
                    <TableCell className="text-center">
                      <Button variant="ghost" size="icon" className="size-8 text-slate-500 hover:text-rose-600" onClick={() => handleDelete(m.id)}>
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
