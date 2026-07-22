"use client"

import { useState, useEffect } from "react"
import { toast } from "sonner"
import {
  ArrowRightFromLine, Plus, Trash2, Search, Loader2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import {
  Card, CardContent, CardHeader, CardTitle,
} from "@/components/ui/card"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

interface Redirect {
  id: string
  from: string
  to: string
  type: number // 301, 302
  isActive: boolean
  hitCount: number
  createdAt: string
}

export function AdminRedirects() {
  const [redirects, setRedirects] = useState<Redirect[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ from: "", to: "", type: "301" as string, isActive: true })
  const [saving, setSaving] = useState(false)

  async function load() {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/redirects")
      const data = await res.json()
      setRedirects(data.redirects ?? [])
    } catch { toast.error("خطا در دریافت ریدایرکت‌ها") }
    finally { setLoading(false) }
  }

  useEffect(() => {
    const id = setTimeout(() => load(), 0)
    return () => clearTimeout(id)
  }, [])

  async function handleSave() {
    if (!form.from || !form.to) { toast.error("مسیر مبدأ و مقصد الزامی است"); return }
    setSaving(true)
    try {
      const res = await fetch("/api/admin/redirects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      if (res.ok) {
        toast.success("ریدایرکت اضافه شد")
        setForm({ from: "", to: "", type: "301", isActive: true })
        setShowForm(false); load()
      } else {
        const data = await res.json()
        toast.error(data.error || "خطا")
      }
    } catch { toast.error("خطا در ذخیره") }
    finally { setSaving(false) }
  }

  async function handleDelete(id: string) {
    if (!confirm("حذف این ریدایرکت؟")) return
    try {
      const res = await fetch(`/api/admin/redirects?id=${id}`, { method: "DELETE" })
      if (res.ok) { toast.success("حذف شد"); load() }
      else toast.error("خطا در حذف")
    } catch { toast.error("خطا") }
  }

  async function toggleActive(id: string, current: boolean) {
    try {
      await fetch(`/api/admin/redirects?id=${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !current }),
      })
      load()
    } catch { toast.error("خطا") }
  }

  const filtered = redirects.filter(r =>
    !search || r.from.includes(search) || r.to.includes(search)
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <ArrowRightFromLine className="h-5 w-5" /> مدیریت ریدایرکت‌ها
        </h2>
        <Button onClick={() => setShowForm(true)} size="sm">
          <Plus className="ml-1 h-4 w-4" /> افزودن ریدایرکت
        </Button>
      </div>

      {showForm && (
        <Card className="border-violet-200">
          <CardHeader><CardTitle className="text-sm">ریدایرکت جدید</CardTitle></CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label>مسیر مبدأ</Label>
                <Input value={form.from} onChange={(e) => setForm({ ...form, from: e.target.value })} placeholder="/old-page" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>مسیر مقصد</Label>
                <Input value={form.to} onChange={(e) => setForm({ ...form, to: e.target.value })} placeholder="/new-page" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>نوع</Label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="301">۳۰۱ (دائمی)</SelectItem>
                    <SelectItem value="302">۳۰۲ (موقت)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2 pt-6">
                <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} id="redirectActive" />
                <Label htmlFor="redirectActive">فعال</Label>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <Button onClick={handleSave} disabled={saving} size="sm">
                {saving && <Loader2 className="ml-1 h-3 w-3 animate-spin" />}
                ذخیره
              </Button>
              <Button variant="outline" onClick={() => setShowForm(false)} size="sm">انصراف</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input placeholder="جستجوی مسیر..." value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-xs" />
            <Badge variant="outline">{filtered.length} ریدایرکت</Badge>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin" /></div>
          ) : filtered.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground">ریدایرکتی ثبت نشده</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>مسیر مبدأ</TableHead>
                  <TableHead>مسیر مقصد</TableHead>
                  <TableHead>نوع</TableHead>
                  <TableHead>بازدید</TableHead>
                  <TableHead>وضعیت</TableHead>
                  <TableHead className="text-right">عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-mono text-xs">{r.from}</TableCell>
                    <TableCell className="font-mono text-xs">{r.to}</TableCell>
                    <TableCell><Badge variant="outline">{r.type}</Badge></TableCell>
                    <TableCell className="text-xs">{r.hitCount}</TableCell>
                    <TableCell>
                      <button onClick={() => toggleActive(r.id, r.isActive)}>
                        <Badge variant={r.isActive ? "default" : "secondary"}>
                          {r.isActive ? "فعال" : "غیرفعال"}
                        </Badge>
                      </button>
                    </TableCell>
                    <TableCell>
                      <Button variant="destructive" size="sm" onClick={() => handleDelete(r.id)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
