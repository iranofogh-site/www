"use client"

import { useEffect, useState } from "react"
import { Save, Settings } from "lucide-react"

const INITIAL = {
  siteTitle: "",
  siteDescription: "",
  siteSlogan: "",
  siteNameEn: "",
  logoText: "",
  contactPhone: "",
  contactPhone2: "",
  contactMobile: "",
  contactMobile2: "",
  contactEmail: "",
  contactAddress: "",
  workingHours: "",
  footerText: "",
  socialInstagram: "",
  socialTelegram: "",
  socialWhatsapp: "",
  socialAparat: "",
  socialRubika: "",
  socialBale: "",
  socialFacebook: "",
  socialX: "",
  socialYoutube: "",
  socialLinkedin: "",
}

export default function AdminSettings() {
  const [form, setForm] = useState(INITIAL)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) setForm({ ...INITIAL, ...d.settings })
      })
      .finally(() => setLoading(false))
  }, [])

  async function handleSave() {
    setSaving(true)
    setMessage(null)
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (res.ok) {
        setMessage("تنظیمات با موفقیت ذخیره شد")
      } else {
        setMessage("خطا در ذخیره: " + (data.error || ""))
      }
    } catch {
      setMessage("خطا در ارتباط با سرور")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="p-8 text-center text-sm text-muted-foreground">در حال بارگذاری…</div>
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h2 className="flex items-center gap-2 text-xl font-bold">
        <Settings className="h-5 w-5" /> تنظیمات کلی سایت
      </h2>

      {message && (
        <div className="rounded-lg border border-green-300 bg-green-50 p-3 text-sm text-green-700">
          {message}
        </div>
      )}

      <div className="space-y-6 rounded-xl border bg-card p-6">
        {/* بخش هویت */}
        <fieldset className="space-y-3">
          <legend className="text-sm font-bold">هویت سایت</legend>
          <Row label="عنوان سایت">
            <input value={form.siteTitle} onChange={(e) => setForm({ ...form, siteTitle: e.target.value })} className="w-full rounded-lg border bg-background px-3 py-2 text-sm" />
          </Row>
          <Row label="عنوان انگلیسی">
            <input value={form.siteNameEn} onChange={(e) => setForm({ ...form, siteNameEn: e.target.value })} className="w-full rounded-lg border bg-background px-3 py-2 text-sm" />
          </Row>
          <Row label="شعار">
            <input value={form.siteSlogan} onChange={(e) => setForm({ ...form, siteSlogan: e.target.value })} className="w-full rounded-lg border bg-background px-3 py-2 text-sm" />
          </Row>
          <Row label="توضیحات">
            <textarea value={form.siteDescription} onChange={(e) => setForm({ ...form, siteDescription: e.target.value })} rows={3} className="w-full rounded-lg border bg-background px-3 py-2 text-sm" />
          </Row>
          <Row label="متن لوگو">
            <input value={form.logoText} onChange={(e) => setForm({ ...form, logoText: e.target.value })} className="w-full rounded-lg border bg-background px-3 py-2 text-sm" />
          </Row>
          <Row label="متن فوتر">
            <textarea value={form.footerText} onChange={(e) => setForm({ ...form, footerText: e.target.value })} rows={2} className="w-full rounded-lg border bg-background px-3 py-2 text-sm" />
          </Row>
        </fieldset>

        <hr />

        {/* بخش تماس */}
        <fieldset className="space-y-3">
          <legend className="text-sm font-bold">اطلاعات تماس</legend>
          <Row label="تلفن ثابت">
            <input value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} className="w-full rounded-lg border bg-background px-3 py-2 text-sm" dir="ltr" />
          </Row>
          <Row label="تلفن دوم">
            <input value={form.contactPhone2} onChange={(e) => setForm({ ...form, contactPhone2: e.target.value })} className="w-full rounded-lg border bg-background px-3 py-2 text-sm" dir="ltr" />
          </Row>
          <Row label="موبایل">
            <input value={form.contactMobile} onChange={(e) => setForm({ ...form, contactMobile: e.target.value })} className="w-full rounded-lg border bg-background px-3 py-2 text-sm" dir="ltr" />
          </Row>
          <Row label="موبایل دوم">
            <input value={form.contactMobile2} onChange={(e) => setForm({ ...form, contactMobile2: e.target.value })} className="w-full rounded-lg border bg-background px-3 py-2 text-sm" dir="ltr" />
          </Row>
          <Row label="ایمیل">
            <input value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} className="w-full rounded-lg border bg-background px-3 py-2 text-sm" dir="ltr" />
          </Row>
          <Row label="آدرس">
            <textarea value={form.contactAddress} onChange={(e) => setForm({ ...form, contactAddress: e.target.value })} rows={2} className="w-full rounded-lg border bg-background px-3 py-2 text-sm" />
          </Row>
          <Row label="ساعات کاری">
            <input value={form.workingHours} onChange={(e) => setForm({ ...form, workingHours: e.target.value })} className="w-full rounded-lg border bg-background px-3 py-2 text-sm" />
          </Row>
        </fieldset>

        <hr />

        {/* شبکه‌های اجتماعی */}
        <fieldset className="space-y-3">
          <legend className="text-sm font-bold">شبکه‌های اجتماعی</legend>
          <Row label="اینستاگرام">
            <input value={form.socialInstagram} onChange={(e) => setForm({ ...form, socialInstagram: e.target.value })} className="w-full rounded-lg border bg-background px-3 py-2 font-mono text-sm" dir="ltr" placeholder="iranofogh" />
          </Row>
          <Row label="تلگرام">
            <input value={form.socialTelegram} onChange={(e) => setForm({ ...form, socialTelegram: e.target.value })} className="w-full rounded-lg border bg-background px-3 py-2 font-mono text-sm" dir="ltr" />
          </Row>
          <Row label="واتس‌اپ">
            <input value={form.socialWhatsapp} onChange={(e) => setForm({ ...form, socialWhatsapp: e.target.value })} className="w-full rounded-lg border bg-background px-3 py-2 font-mono text-sm" dir="ltr" placeholder="989121234567" />
          </Row>
          <Row label="آپارات">
            <input value={form.socialAparat} onChange={(e) => setForm({ ...form, socialAparat: e.target.value })} className="w-full rounded-lg border bg-background px-3 py-2 font-mono text-sm" dir="ltr" />
          </Row>
          <Row label="روبیکا">
            <input value={form.socialRubika} onChange={(e) => setForm({ ...form, socialRubika: e.target.value })} className="w-full rounded-lg border bg-background px-3 py-2 font-mono text-sm" dir="ltr" />
          </Row>
          <Row label="بله">
            <input value={form.socialBale} onChange={(e) => setForm({ ...form, socialBale: e.target.value })} className="w-full rounded-lg border bg-background px-3 py-2 font-mono text-sm" dir="ltr" />
          </Row>
          <Row label="فیسبوک">
            <input value={form.socialFacebook} onChange={(e) => setForm({ ...form, socialFacebook: e.target.value })} className="w-full rounded-lg border bg-background px-3 py-2 font-mono text-sm" dir="ltr" placeholder="iranofogh" />
          </Row>
          <Row label="ایکس (توییتر)">
            <input value={form.socialX} onChange={(e) => setForm({ ...form, socialX: e.target.value })} className="w-full rounded-lg border bg-background px-3 py-2 font-mono text-sm" dir="ltr" placeholder="iranofogh" />
          </Row>
          <Row label="یوتیوب">
            <input value={form.socialYoutube} onChange={(e) => setForm({ ...form, socialYoutube: e.target.value })} className="w-full rounded-lg border bg-background px-3 py-2 font-mono text-sm" dir="ltr" placeholder="@iranofogh" />
          </Row>
          <Row label="لینکدین">
            <input value={form.socialLinkedin} onChange={(e) => setForm({ ...form, socialLinkedin: e.target.value })} className="w-full rounded-lg border bg-background px-3 py-2 font-mono text-sm" dir="ltr" placeholder="iranofogh" />
          </Row>
        </fieldset>

        <button
          onClick={handleSave}
          disabled={saving}
          className="flex w-full items-center justify-center gap-1 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60"
        >
          <Save className="h-4 w-4" /> {saving ? "در حال ذخیره…" : "ذخیره تنظیمات"}
        </button>
      </div>
    </div>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <label className="text-xs text-muted-foreground">{label}</label>
      {children}
    </div>
  )
}
