"use client"

import { useState, useEffect } from "react"
import { toast } from "sonner"
import {
  Palette, Save, Loader2, Image as ImageIcon,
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

const FONTS = [
  { value: "vazirmatn", label: "وزیرمتن" },
  { value: "iran-sans", label: "ایران سنس" },
  { value: "shabnam", label: "شبنم" },
  { value: "sahel", label: "ساحل" },
  { value: "yekan", label: "یکان" },
  { value: "parastoo", label: "پرستو" },
]

const PRESET_COLORS = [
  { name: "بنفش (پیش‌فرض)", primary: "#7c3aed", secondary: "#6d28d9", accent: "#f59e0b" },
  { name: "آبی", primary: "#2563eb", secondary: "#1d4ed8", accent: "#06b6d4" },
  { name: "سبز", primary: "#059669", secondary: "#047857", accent: "#10b981" },
  { name: "قرمز", primary: "#dc2626", secondary: "#b91c1c", accent: "#f97316" },
  { name: "نارنجی", primary: "#ea580c", secondary: "#c2410c", accent: "#eab308" },
  { name: "صورتی", primary: "#db2777", secondary: "#be185d", accent: "#a855f7" },
  { name: "تیره", primary: "#1e293b", secondary: "#0f172a", accent: "#64748b" },
]

interface ThemeSettings {
  primaryColor: string
  secondaryColor: string
  accentColor: string
  fontFamily: string
  logoUrl: string
  faviconUrl: string
  customCss: string
  borderRadius: string
  headerLayout: "default" | "centered" | "compact"
  footerLayout: "default" | "simple" | "compact"
}

const DEFAULTS: ThemeSettings = {
  primaryColor: "#7c3aed",
  secondaryColor: "#6d28d9",
  accentColor: "#f59e0b",
  fontFamily: "vazirmatn",
  logoUrl: "",
  faviconUrl: "",
  customCss: "",
  borderRadius: "0.75",
  headerLayout: "default",
  footerLayout: "default",
}

export function AdminTheme() {
  const [form, setForm] = useState<ThemeSettings>(DEFAULTS)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch("/api/admin/theme")
      .then((r) => r.json())
      .then((d) => { if (d.theme) setForm({ ...DEFAULTS, ...d.theme }) })
      .finally(() => setLoading(false))
  }, [])

  async function handleSave() {
    setSaving(true)
    try {
      const res = await fetch("/api/admin/theme", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      if (res.ok) {
        toast.success("تنظیمات ظاهری ذخیره شد")
        applyTheme(form)
      } else toast.error("خطا در ذخیره")
    } catch { toast.error("خطا در ارتباط") }
    finally { setSaving(false) }
  }

  function applyTheme(t: ThemeSettings) {
    const root = document.documentElement
    root.style.setProperty("--primary", t.primaryColor)
    root.style.setProperty("--secondary", t.secondaryColor)
    root.style.setProperty("--accent", t.accentColor)
    root.style.setProperty("--border-radius", `${t.borderRadius}rem`)
    if (t.faviconUrl) {
      const link = document.querySelector<HTMLLinkElement>("link[rel*='icon']") || document.createElement("link")
      link.rel = "icon"
      link.href = t.faviconUrl
      document.head.appendChild(link)
    }
  }

  function applyPreset(preset: typeof PRESET_COLORS[0]) {
    setForm({ ...form, primaryColor: preset.primary, secondaryColor: preset.secondary, accentColor: preset.accent })
  }

  if (loading) {
    return <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin" /></div>
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h2 className="flex items-center gap-2 text-xl font-bold">
        <Palette className="h-5 w-5" /> شخصی‌سازی ظاهر
      </h2>

      <Card>
        <CardHeader><CardTitle className="text-sm">رنگ‌های اصلی</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {PRESET_COLORS.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => applyPreset(p)}
                className="flex h-10 items-center gap-2 rounded-lg border px-3 text-xs transition-colors hover:border-violet-300"
                style={{ borderColor: p.primary }}
              >
                <span className="size-4 rounded-full" style={{ backgroundColor: p.primary }} />
                {p.name}
              </button>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <Label>رنگ اصلی</Label>
              <div className="flex gap-2">
                <input type="color" value={form.primaryColor} onChange={(e) => setForm({ ...form, primaryColor: e.target.value })} className="h-10 w-12 cursor-pointer rounded border" />
                <Input value={form.primaryColor} onChange={(e) => setForm({ ...form, primaryColor: e.target.value })} />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>رنگ ثانویه</Label>
              <div className="flex gap-2">
                <input type="color" value={form.secondaryColor} onChange={(e) => setForm({ ...form, secondaryColor: e.target.value })} className="h-10 w-12 cursor-pointer rounded border" />
                <Input value={form.secondaryColor} onChange={(e) => setForm({ ...form, secondaryColor: e.target.value })} />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>رنگ تأکید</Label>
              <div className="flex gap-2">
                <input type="color" value={form.accentColor} onChange={(e) => setForm({ ...form, accentColor: e.target.value })} className="h-10 w-12 cursor-pointer rounded border" />
                <Input value={form.accentColor} onChange={(e) => setForm({ ...form, accentColor: e.target.value })} />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-sm">تایپوگرافی و لوگو</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <Label>فونت</Label>
            <Select value={form.fontFamily} onValueChange={(v) => setForm({ ...form, fontFamily: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {FONTS.map((f) => (
                  <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>لوگو (آدرس تصویر)</Label>
            <div className="flex gap-2">
              <Input value={form.logoUrl} onChange={(e) => setForm({ ...form, logoUrl: e.target.value })} placeholder="/logo.png" />
              {form.logoUrl && (
                <div className="flex size-10 items-center justify-center rounded-lg border">
                  <ImageIcon className="h-5 w-5 text-muted-foreground" />
                </div>
              )}
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Favicon (آدرس تصویر)</Label>
            <Input value={form.faviconUrl} onChange={(e) => setForm({ ...form, faviconUrl: e.target.value })} placeholder="/favicon.ico" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>انحنای گوشه‌ها (rem)</Label>
            <Input type="number" step="0.25" value={form.borderRadius} onChange={(e) => setForm({ ...form, borderRadius: e.target.value })} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-sm">چیدمان</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <Label>سربرگ</Label>
            <Select value={form.headerLayout} onValueChange={(v: ThemeSettings["headerLayout"]) => setForm({ ...form, headerLayout: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="default">پیش‌فرض</SelectItem>
                <SelectItem value="centered">وسط‌چین</SelectItem>
                <SelectItem value="compact">فشرده</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>فوتر</Label>
            <Select value={form.footerLayout} onValueChange={(v: ThemeSettings["footerLayout"]) => setForm({ ...form, footerLayout: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="default">پیش‌فرض</SelectItem>
                <SelectItem value="simple">ساده</SelectItem>
                <SelectItem value="compact">فشرده</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-sm">CSS سفارشی</CardTitle></CardHeader>
        <CardContent>
          <textarea
            value={form.customCss}
            onChange={(e) => setForm({ ...form, customCss: e.target.value })}
            className="w-full rounded-lg border p-3 text-xs font-mono"
            rows={6}
            placeholder="body { ... }"
            dir="ltr"
          />
        </CardContent>
      </Card>

      <Button onClick={handleSave} disabled={saving} className="w-full">
        {saving && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
        <Save className="ml-2 h-4 w-4" />
        ذخیره تنظیمات ظاهری
      </Button>
    </div>
  )
}
