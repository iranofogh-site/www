"use client"

import { useState, useEffect } from "react"
import { Users, Target, Send, Plus, Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface Campaign {
  id: string
  name: string
  type: string
  triggerDays: number
  discountPct: number
  usedCount: number
  isActive: boolean
}

const TYPE_LABELS: Record<string, string> = {
  winback: "بازگشت مشتری",
  reengagement: "فعال‌سازی مجدد",
  reactivation: "احیای حساب",
  birthday: "تولد",
}

export function AdminRetention() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState<Campaign | null>(null)
  const [form, setForm] = useState({ name: "", type: "winback", triggerDays: "30", discountPct: "10" })

  useEffect(() => { load() }, [])

  async function load() {
    try {
      const res = await fetch("/api/admin/retention")
      if (res.ok) { const d = await res.json(); setCampaigns(d.campaigns || []) }
    } catch { /* ignored — best-effort */ }
    setLoading(false)
  }

  async function save() {
    const res = await fetch("/api/admin/retention", {
      method: editItem ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, id: editItem?.id, triggerDays: Number(form.triggerDays), discountPct: Number(form.discountPct) }),
    })
    if (res.ok) { setShowForm(false); setEditItem(null); setForm({ name: "", type: "winback", triggerDays: "30", discountPct: "10" }); load() }
  }

  async function remove(id: string) {
    if (!window.confirm("حذف کمپین؟")) return
    await fetch(`/api/admin/retention?id=${id}`, { method: "DELETE" })
    load()
  }

  function edit(c: Campaign) {
    setEditItem(c)
    setForm({ name: c.name, type: c.type, triggerDays: String(c.triggerDays), discountPct: String(c.discountPct) })
    setShowForm(true)
  }

  if (loading) return <div className="flex items-center justify-center py-20"><div className="size-8 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" /></div>

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm"><Users size={16} />بازگشت مشتریان</CardTitle>
        </CardHeader>
        <CardContent>
          <Button size="sm" className="mb-4" onClick={() => { setEditItem(null); setForm({ name: "", type: "winback", triggerDays: "30", discountPct: "10" }); setShowForm(true) }}>
            <Plus size={14} /> کمپین جدید
          </Button>

          {showForm && (
            <div className="mb-4 rounded-lg border border-violet-200 bg-violet-50/50 p-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                <div><Label className="text-xs">نام کمپین</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="text-sm" /></div>
                <div><Label className="text-xs">نوع</Label>
                  <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs">
                    {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
                <div><Label className="text-xs">روز ماشه</Label><Input value={form.triggerDays} onChange={(e) => setForm({ ...form, triggerDays: e.target.value })} className="text-sm" /></div>
                <div><Label className="text-xs">درصد تخفیف</Label><Input value={form.discountPct} onChange={(e) => setForm({ ...form, discountPct: e.target.value })} className="text-sm" /></div>
              </div>
              <div className="mt-3 flex gap-2">
                <Button size="sm" onClick={save}>{editItem ? "ویرایش" : "ایجاد"}</Button>
                <Button size="sm" variant="outline" onClick={() => { setShowForm(false); setEditItem(null) }}>لغو</Button>
              </div>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead><tr className="border-b text-slate-500">
                <th className="p-2 text-right">نام</th>
                <th className="p-2 text-right">نوع</th>
                <th className="p-2 text-center">روز ماشه</th>
                <th className="p-2 text-center">تخفیف</th>
                <th className="p-2 text-center">استفاده</th>
                <th className="p-2 text-center">وضعیت</th>
                <th className="p-2 text-center">عملیات</th>
              </tr></thead>
              <tbody>
                {campaigns.map((c) => (
                  <tr key={c.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="p-2 font-medium text-slate-800">{c.name}</td>
                    <td className="p-2 text-slate-600">{TYPE_LABELS[c.type] || c.type}</td>
                    <td className="p-2 text-center text-slate-600">{c.triggerDays} روز</td>
                    <td className="p-2 text-center text-emerald-600">%{c.discountPct}</td>
                    <td className="p-2 text-center text-slate-600">{c.usedCount}</td>
                    <td className="p-2 text-center">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] ${c.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                        {c.isActive ? "فعال" : "غیرفعال"}
                      </span>
                    </td>
                    <td className="p-2 text-center">
                      <div className="flex justify-center gap-1">
                        <button onClick={() => edit(c)} className="rounded p-1 text-slate-400 hover:bg-violet-50 hover:text-violet-600"><Pencil size={12} /></button>
                        <button onClick={() => remove(c.id)} className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={12} /></button>
                      </div>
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
