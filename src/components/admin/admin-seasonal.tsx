"use client"

import { useState, useEffect } from "react"
import { CalendarDays, Plus, Trash2, Search, Sun, CloudSun, Leaf, Snowflake } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const SEASONS = [
  { id: "spring", label: "بهار", icon: Sun, color: "text-emerald-600" },
  { id: "summer", label: "تابستان", icon: CloudSun, color: "text-amber-600" },
  { id: "autumn", label: "پاییز", icon: Leaf, color: "text-orange-600" },
  { id: "winter", label: "زمستان", icon: Snowflake, color: "text-sky-600" },
]

export function AdminSeasonal() {
  const [items, setItems] = useState<{ id: string; productId: string; productName?: string; season: string; year: number; isActive: boolean }[]>([])
  const [loading, setLoading] = useState(true)
  const [productSearch, setProductSearch] = useState("")
  const [season, setSeason] = useState("spring")
  const [year, setYear] = useState(String(new Date().getFullYear()))

  useEffect(() => { load() }, [])

  async function load() {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/seasonal")
      const data = await res.json()
      setItems(data.items || [])
    } catch { /* ignored — best-effort */ }
    setLoading(false)
  }

  async function addProduct() {
    const pid = productSearch.trim()
    if (!pid) return
    const res = await fetch("/api/admin/seasonal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: pid, season, year: Number(year) }),
    })
    if (res.ok) { setProductSearch(""); load() }
    else { const d = await res.json(); alert(d.error || "خطا") }
  }

  async function remove(id: string) {
    await fetch(`/api/admin/seasonal?id=${id}`, { method: "DELETE" })
    load()
  }

  const grouped = SEASONS.map((s) => ({
    ...s,
    items: items.filter((i) => i.season === s.id),
  }))

  if (loading) return <div className="flex items-center justify-center py-20"><div className="size-8 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" /></div>

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm"><CalendarDays size={16} />محصولات فصلی</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex flex-wrap items-end gap-2 rounded-lg border border-slate-200 p-3">
            <div>
              <Label className="text-xs">شناسه محصول</Label>
              <Input value={productSearch} onChange={(e) => setProductSearch(e.target.value)} placeholder="ID محصول" className="w-40 text-sm" />
            </div>
            <div>
              <Label className="text-xs">فصل</Label>
              <select value={season} onChange={(e) => setSeason(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs">
                {SEASONS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </div>
            <div>
              <Label className="text-xs">سال</Label>
              <Input value={year} onChange={(e) => setYear(e.target.value)} className="w-20 text-sm" />
            </div>
            <Button size="sm" onClick={addProduct}><Plus size={14} /> افزودن</Button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {grouped.map((s) => (
              <div key={s.id} className="rounded-lg border border-slate-200">
                <div className={`flex items-center gap-2 border-b border-slate-100 px-3 py-2 ${s.color}`}>
                  <s.icon size={16} />
                  <span className="text-sm font-medium">{s.label}</span>
                  <span className="mr-auto text-[10px] text-slate-400">{s.items.length} محصول</span>
                </div>
                <div className="max-h-48 overflow-y-auto">
                  {s.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between px-3 py-2 text-xs text-slate-700 hover:bg-slate-50">
                      <span>{item.productId?.slice(0, 12)}... ({item.year})</span>
                      <button onClick={() => remove(item.id)} className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600">
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                  {s.items.length === 0 && <div className="p-3 text-center text-[10px] text-slate-400">محصولی نیست</div>}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
