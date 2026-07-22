"use client"

import { useState, useEffect } from "react"
import { toast } from "sonner"
import {
  Plus, Trash2, Search, Loader2, Percent,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import {
  Card, CardContent, CardHeader, CardTitle,
} from "@/components/ui/card"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import { formatPrice, toPersianDigits } from "@/lib/utils"

interface TaxRule {
  id: string
  name: string
  rate: number // percent
  type: "product" | "shipping" | "global"
  region: string // all, province, city
  regionName?: string
  isActive: boolean
  createdAt: string
}

export function AdminTax() {
  const [rules, setRules] = useState<TaxRule[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<TaxRule | null>(null)
  const [form, setForm] = useState({
    name: "", rate: "9", type: "global" as TaxRule["type"],
    region: "all" as string, regionName: "", isActive: true,
  })
  const [saving, setSaving] = useState(false)

  async function load() {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/tax")
      const data = await res.json()
      setRules(data.rules ?? [])
    } catch { toast.error("خطا در دریافت مالیات‌ها") }
    finally { setLoading(false) }
  }

  useEffect(() => {
    const id = setTimeout(() => load(), 0)
    return () => clearTimeout(id)
  }, [])

  function resetForm() {
    setForm({ name: "", rate: "9", type: "global", region: "all", regionName: "", isActive: true })
    setEditing(null)
  }

  async function handleSave() {
    if (!form.name || !form.rate) { toast.error("نام و نرخ مالیات الزامی است"); return }
    setSaving(true)
    try {
      const method = editing ? "PUT" : "POST"
      const url = editing ? `/api/admin/tax?id=${editing.id}` : "/api/admin/tax"
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error("خطا")
      toast.success(editing ? "مالیات ویرایش شد" : "مالیات اضافه شد")
      resetForm(); setShowForm(false); load()
    } catch { toast.error("خطا در ذخیره") }
    finally { setSaving(false) }
  }

  async function handleDelete(id: string) {
    if (!confirm("حذف این نرخ مالیات؟")) return
    try {
      const res = await fetch(`/api/admin/tax?id=${id}`, { method: "DELETE" })
      if (!res.ok) throw new Error("خطا")
      toast.success("حذف شد"); load()
    } catch { toast.error("خطا در حذف") }
  }

  function handleEdit(rule: TaxRule) {
    setEditing(rule)
    setForm({
      name: rule.name,
      rate: String(rule.rate),
      type: rule.type,
      region: rule.region,
      regionName: rule.regionName || "",
      isActive: rule.isActive,
    })
    setShowForm(true)
  }

  const filtered = rules.filter(r =>
    !search || r.name.includes(search) || String(r.rate).includes(search)
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <Percent className="h-5 w-5" /> مدیریت مالیات‌ها
        </h2>
        <Button onClick={() => { resetForm(); setShowForm(true) }} size="sm">
          <Plus className="ml-1 h-4 w-4" /> افزودن نرخ مالیات
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="جستجوی نرخ مالیات..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-xs"
            />
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin" /></div>
          ) : filtered.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground">نرخ مالیاتی ثبت نشده است</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>نام</TableHead>
                  <TableHead>نرخ</TableHead>
                  <TableHead>نوع</TableHead>
                  <TableHead>منطقه</TableHead>
                  <TableHead>وضعیت</TableHead>
                  <TableHead className="text-right">عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">{r.name}</TableCell>
                    <TableCell>{toPersianDigits(String(r.rate))}%</TableCell>
                    <TableCell>{r.type === "global" ? "سراسری" : r.type === "product" ? "محصول" : "حمل و نقل"}</TableCell>
                    <TableCell>{r.region === "all" ? "همه مناطق" : r.regionName || r.region}</TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs ${r.isActive ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"}`}>
                        {r.isActive ? "فعال" : "غیرفعال"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleEdit(r)}>ویرایش</Button>
                        <Button variant="destructive" size="sm" onClick={() => handleDelete(r.id)}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {showForm && (
        <Card className="border-violet-200">
          <CardHeader><CardTitle className="text-sm">{editing ? "ویرایش نرخ مالیات" : "افزودن نرخ مالیات جدید"}</CardTitle></CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label>نام مالیات</Label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="مثال: مالیات بر ارزش افزوده" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>نرخ (درصد)</Label>
                <Input type="number" value={form.rate} onChange={(e) => setForm({ ...form, rate: e.target.value })} placeholder="۹" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>نوع</Label>
                <Select value={form.type} onValueChange={(v: TaxRule["type"]) => setForm({ ...form, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="global">سراسری</SelectItem>
                    <SelectItem value="product">محصول</SelectItem>
                    <SelectItem value="shipping">حمل و نقل</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>منطقه</Label>
                <Select value={form.region} onValueChange={(v) => setForm({ ...form, region: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">همه مناطق</SelectItem>
                    <SelectItem value="province">استان</SelectItem>
                    <SelectItem value="city">شهر</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {form.region !== "all" && (
                <div className="flex flex-col gap-1.5">
                  <Label>نام منطقه</Label>
                  <Input value={form.regionName} onChange={(e) => setForm({ ...form, regionName: e.target.value })} placeholder="مثال: تهران" />
                </div>
              )}
              <div className="flex items-center gap-2">
                <Switch checked={form.isActive} onCheckedChange={(v) => setForm({ ...form, isActive: v })} />
                <Label>فعال</Label>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <Button onClick={handleSave} disabled={saving}>
                {saving && <Loader2 className="ml-1 h-4 w-4 animate-spin" />}
                {editing ? "بروزرسانی" : "ذخیره"}
              </Button>
              <Button variant="outline" onClick={() => { setShowForm(false); resetForm() }}>انصراف</Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
