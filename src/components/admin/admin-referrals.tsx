"use client"

import { useState, useEffect } from "react"
import { Gift, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface ReferralStats {
  totalReferrals: number
  completedReferrals: number
  totalRewards: number
  activeCodes: number
}

export function AdminReferrals() {
  const [stats, setStats] = useState<ReferralStats>({ totalReferrals: 0, completedReferrals: 0, totalRewards: 0, activeCodes: 0 })
  const [codes, setCodes] = useState<{ id: string; code: string; userId: string; usageCount: number; rewardPoints: number; isActive: boolean }[]>([])
  const [loading, setLoading] = useState(true)
  const [rewardPoints, setRewardPoints] = useState("500")

  const load = async () => {
    setLoading(true)
    try {
      const [statsRes, codesRes] = await Promise.all([
        fetch("/api/admin/referrals/stats"),
        fetch("/api/admin/referrals"),
      ])
      if (statsRes.ok) setStats(await statsRes.json())
      if (codesRes.ok) { const d = await codesRes.json(); setCodes(d.codes || []) }
    } catch { /* ignored — best-effort */ }
    setLoading(false)
  }

  useEffect(() => { setTimeout(() => load(), 0) }, [])

  const updateRewards = async () => {
    const res = await fetch("/api/admin/referrals/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rewardPoints: Number(rewardPoints) }),
    })
    if (res.ok) alert("✅ تنظیمات ذخیره شد")
  }

  if (loading) return <div className="flex items-center justify-center py-20"><div className="size-8 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" /></div>

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm"><Gift size={16} />سیستم معرفی دوستان</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Stats */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "کل دعوت‌ها", value: stats.totalReferrals, color: "from-violet-500 to-purple-600" },
              { label: "تکمیل شده", value: stats.completedReferrals, color: "from-emerald-500 to-emerald-600" },
              { label: "جوایز داده شده", value: stats.totalRewards, color: "from-amber-500 to-orange-600" },
              { label: "کدهای فعال", value: stats.activeCodes, color: "from-sky-500 to-sky-600" },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-slate-100 bg-slate-50/60 p-3 text-center">
                <div className={`mx-auto mb-1 inline-flex size-8 items-center justify-center rounded-full bg-gradient-to-br ${s.color} text-white`}>
                  <Users size={14} />
                </div>
                <p className="text-lg font-bold text-slate-800">{s.value.toLocaleString("fa-IR")}</p>
                <p className="text-[10px] text-slate-500">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Settings */}
          <div className="rounded-lg border border-slate-200 p-4">
            <h3 className="mb-2 text-sm font-medium text-slate-700">تنظیمات پاداش دعوت</h3>
            <div className="flex flex-wrap items-end gap-2">
              <div>
                <Label className="text-xs">امتیاز هر دعوت</Label>
                <Input value={rewardPoints} onChange={(e) => setRewardPoints(e.target.value)} className="w-32 text-sm" />
              </div>
              <Button size="sm" onClick={updateRewards}>ذخیره</Button>
            </div>
          </div>

          {/* Referral Codes */}
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead><tr className="border-b text-slate-500">
                <th className="p-2 text-right">کد دعوت</th>
                <th className="p-2 text-right">کاربر</th>
                <th className="p-2 text-center">استفاده</th>
                <th className="p-2 text-center">پاداش</th>
                <th className="p-2 text-center">وضعیت</th>
              </tr></thead>
              <tbody>
                {codes.map((c) => (
                  <tr key={c.id} className="border-b border-slate-100">
                    <td className="p-2 font-mono font-bold text-violet-700">{c.code}</td>
                    <td className="p-2 text-slate-600">{c.userId?.slice(0, 8)}...</td>
                    <td className="p-2 text-center text-slate-600">{c.usageCount}</td>
                    <td className="p-2 text-center text-slate-600">{c.rewardPoints}</td>
                    <td className="p-2 text-center">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] ${c.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                        {c.isActive ? "فعال" : "غیرفعال"}
                      </span>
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
