"use client"

import { useState, useEffect } from "react"
import { Plus, Pencil, Trash2, Search, Building2, Phone, Mail, MapPin, Star, Package } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface Supplier {
  id: string
  name: string
  companyName: string | null
  phone: string | null
  mobile: string | null
  email: string | null
  province: string | null
  city: string | null
  score: number
  status: string
  leadTime: number
  isActive: boolean
  createdAt: string
}

function toFa(n: number | string): string {
  return String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)])
}

export function AdminSuppliers() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState<Supplier | null>(null)
  const [form, setForm] = useState({ name: "", companyName: "", phone: "", mobile: "", email: "", province: "", city: "", leadTime: "7" })

  useEffect(() => { load() }, [])

  async function load() {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/suppliers")
      const data = await res.json()
      setSuppliers(data.suppliers || [])
    } catch { setSuppliers([]) }
    setLoading(false)
  }

  async function save() {
    const res = await fetch("/api/admin/suppliers", {
      method: editItem ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, id: editItem?.id, leadTime: Number(form.leadTime) }),
    })
    if (res.ok) { setShowForm(false); setEditItem(null); setForm({ name: "", companyName: "", phone: "", mobile: "", email: "", province: "", city: "", leadTime: "7" }); load() }
  }

  async function remove(id: string) {
    if (!window.confirm("حذف تأمین‌کننده؟")) return
    await fetch(`/api/admin/suppliers?id=${id}`, { method: "DELETE" })
    load()
  }

  function edit(s: Supplier) {
    setEditItem(s)
    setForm({ name: s.name, companyName: s.companyName || "", phone: s.phone || "", mobile: s.mobile || "", email: s.email || "", province: s.province || "", city: s.city || "", leadTime: String(s.leadTime) })
    setShowForm(true)
  }

  const filtered = suppliers.filter((s) =>
    s.name.includes(search) || s.companyName?.includes(search) || s.phone?.includes(search) || s.email?.includes(search)
  )

  if (loading) return <div className="flex items-center justify-center py-20"><div className="size-8 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" /></div>

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm"><Building2 size={16} />مدیریت تأمین‌کنندگان</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex flex-wrap gap-2">
            <div className="relative flex-1">
              <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input placeholder="جستجوی تأمین‌کننده..." value={search} onChange={(e) => setSearch(e.target.value)} className="pr-9 text-sm" />
            </div>
            <Button size="sm" onClick={() => { setEditItem(null); setForm({ name: "", companyName: "", phone: "", mobile: "", email: "", province: "", city: "", leadTime: "7" }); setShowForm(true) }}>
              <Plus size={14} /> افزودن تأمین‌کننده
            </Button>
          </div>

          {showForm && (
            <div className="mb-4 rounded-lg border border-violet-200 bg-violet-50/50 p-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div><Label className="text-xs">نام تأمین‌کننده *</Label><Input size={1} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="text-sm" /></div>
                <div><Label className="text-xs">شرکت</Label><Input size={1} value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} className="text-sm" /></div>
                <div><Label className="text-xs">موبایل</Label><Input size={1} value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} className="text-sm" /></div>
                <div><Label className="text-xs">تلفن</Label><Input size={1} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="text-sm" /></div>
                <div><Label className="text-xs">ایمیل</Label><Input size={1} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="text-sm" /></div>
                <div><Label className="text-xs">زمان تحویل (روز)</Label><Input size={1} value={form.leadTime} onChange={(e) => setForm({ ...form, leadTime: e.target.value })} className="text-sm" /></div>
                <div><Label className="text-xs">استان</Label><Input size={1} value={form.province} onChange={(e) => setForm({ ...form, province: e.target.value })} className="text-sm" /></div>
                <div><Label className="text-xs">شهر</Label><Input size={1} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="text-sm" /></div>
              </div>
              <div className="mt-3 flex gap-2">
                <Button size="sm" onClick={save}>{editItem ? "ویرایش" : "افزودن"}</Button>
                <Button size="sm" variant="outline" onClick={() => { setShowForm(false); setEditItem(null) }}>لغو</Button>
              </div>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead><tr className="border-b text-slate-500">
                <th className="p-2 text-right">نام/شرکت</th>
                <th className="p-2 text-right">تلفن</th>
                <th className="p-2 text-right">ایمیل</th>
                <th className="p-2 text-right">موقعیت</th>
                <th className="p-2 text-center">امتیاز</th>
                <th className="p-2 text-center">تحویل</th>
                <th className="p-2 text-center">وضعیت</th>
                <th className="p-2 text-center">عملیات</th>
              </tr></thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="p-2">
                      <div className="font-medium text-slate-800">{s.name}</div>
                      {s.companyName && <div className="text-[10px] text-slate-400">{s.companyName}</div>}
                    </td>
                    <td className="p-2 text-slate-600">{s.mobile || s.phone || "-"}</td>
                    <td className="p-2 text-slate-600">{s.email || "-"}</td>
                    <td className="p-2 text-slate-600">{[s.province, s.city].filter(Boolean).join("، ") || "-"}</td>
                    <td className="p-2 text-center">
                      <span className="inline-flex items-center gap-1 text-amber-600">
                        <Star size={10} fill="currentColor" />{toFa(s.score)}
                      </span>
                    </td>
                    <td className="p-2 text-center text-slate-600">{toFa(s.leadTime)} روز</td>
                    <td className="p-2 text-center">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] ${s.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                        {s.isActive ? "فعال" : "غیرفعال"}
                      </span>
                    </td>
                    <td className="p-2 text-center">
                      <div className="flex justify-center gap-1">
                        <button onClick={() => edit(s)} className="rounded p-1 text-slate-400 hover:bg-violet-50 hover:text-violet-600"><Pencil size={12} /></button>
                        <button onClick={() => remove(s.id)} className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={12} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={8} className="p-8 text-center text-slate-400">تأمین‌کننده‌ای یافت نشد</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
