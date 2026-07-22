"use client"

import { useState, useEffect } from "react"
import { toast } from "sonner"
import {
  BarChart3, Save, Loader2, Eye, EyeOff, Copy, Check,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import {
  Card, CardContent, CardHeader, CardTitle,
} from "@/components/ui/card"

interface AnalyticsSettings {
  googleAnalyticsId: string
  googleTagManagerId: string
  facebookPixelId: string
  googleSearchConsoleId: string
  customHeadScripts: string
  customBodyScripts: string
  enableAnalytics: boolean
}

const DEFAULTS: AnalyticsSettings = {
  googleAnalyticsId: "",
  googleTagManagerId: "",
  facebookPixelId: "",
  googleSearchConsoleId: "",
  customHeadScripts: "",
  customBodyScripts: "",
  enableAnalytics: true,
}

export function AdminAnalytics() {
  const [form, setForm] = useState<AnalyticsSettings>(DEFAULTS)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetch("/api/admin/analytics")
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled && d && d.analytics) setForm({ ...DEFAULTS, ...d.analytics })
      })
      .catch(() => { if (!cancelled) setError(true) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  function reload() {
    setLoading(true)
    setError(false)
    const id = setTimeout(() => {
      fetch("/api/admin/analytics")
        .then((r) => r.json())
        .then((d) => { if (d && d.analytics) setForm({ ...DEFAULTS, ...d.analytics }) })
        .catch(() => setError(true))
        .finally(() => setLoading(false))
    }, 0)
    return () => clearTimeout(id)
  }

  async function handleSave() {
    setSaving(true)
    try {
      const res = await fetch("/api/admin/analytics", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      if (res.ok) toast.success("تنظیمات آنالیتیکس ذخیره شد")
      else toast.error("خطا در ذخیره")
    } catch { toast.error("خطا در ارتباط") }
    finally { setSaving(false) }
  }

  function copyToClipboard(text: string, id: string) {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(id)
      setTimeout(() => setCopied(null), 2000)
    })
  }

  function getCodeSnippet(type: string): string {
    switch (type) {
      case "ga":
        return `<!-- Google Analytics -->
<script async src="https://www.googletagmanager.com/gtag/js?id=${form.googleAnalyticsId}"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', '${form.googleAnalyticsId}');
</script>`
      case "gtm":
        return `<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${form.googleTagManagerId}');</script>`
      case "fb":
        return `<!-- Facebook Pixel -->
<script>
  !function(f,b,e,v,n,t,s)
  {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};
  if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
  n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];
  s.parentNode.insertBefore(t,s)}(window, document,'script',
  'https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', '${form.facebookPixelId}');
  fbq('track', 'PageView');
</script>`
      default: return ""
    }
  }

  if (loading) {
    return <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin" /></div>
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <Card>
          <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
            <p className="text-sm text-muted-foreground">خطا در بارگذاری تنظیمات آنالیتیکس</p>
            <Button variant="outline" size="sm" onClick={reload}>تلاش مجدد</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h2 className="flex items-center gap-2 text-xl font-bold">
        <BarChart3 className="h-5 w-5" /> مدیریت کدهای ردیابی
      </h2>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">وضعیت</CardTitle>
            <div className="flex items-center gap-2">
              <Switch checked={form.enableAnalytics} onCheckedChange={(v) => setForm({ ...form, enableAnalytics: v })} />
              <Label>{form.enableAnalytics ? "فعال" : "غیرفعال"}</Label>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-sm">Google Analytics 4</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-col gap-1.5">
            <Label>شناسه اندازه‌گیری (G-XXXXXXXXXX)</Label>
            <Input value={form.googleAnalyticsId} onChange={(e) => setForm({ ...form, googleAnalyticsId: e.target.value })} placeholder="G-" />
          </div>
          {form.googleAnalyticsId && (
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground">کد نصب</span>
                <Button variant="ghost" size="sm" onClick={() => copyToClipboard(getCodeSnippet("ga"), "ga")}>
                  {copied === "ga" ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                </Button>
              </div>
              <pre className="overflow-x-auto text-[10px] leading-relaxed" dir="ltr">{getCodeSnippet("ga")}</pre>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-sm">Google Tag Manager</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-col gap-1.5">
            <Label>شناسه (GTM-XXXXXXX)</Label>
            <Input value={form.googleTagManagerId} onChange={(e) => setForm({ ...form, googleTagManagerId: e.target.value })} placeholder="GTM-" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-sm">Facebook Pixel</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-col gap-1.5">
            <Label>شناسه پیکسل</Label>
            <Input value={form.facebookPixelId} onChange={(e) => setForm({ ...form, facebookPixelId: e.target.value })} placeholder="1234567890" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-sm">Google Search Console</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-col gap-1.5">
            <Label>کد تأیید</Label>
            <Input value={form.googleSearchConsoleId} onChange={(e) => setForm({ ...form, googleSearchConsoleId: e.target.value })} placeholder="google-site-verification=..." />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-sm">اسکریپت‌های سفارشی</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <Label>اسکریپت‌های Head (قبل از بسته شدن &lt;/head&gt;)</Label>
            <Textarea value={form.customHeadScripts} onChange={(e) => setForm({ ...form, customHeadScripts: e.target.value })} rows={4} placeholder="&lt;script&gt;...&lt;/script&gt;" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>اسکریپت‌های Body (قبل از بسته شدن &lt;/body&gt;)</Label>
            <Textarea value={form.customBodyScripts} onChange={(e) => setForm({ ...form, customBodyScripts: e.target.value })} rows={4} placeholder="&lt;script&gt;...&lt;/script&gt;" />
          </div>
        </CardContent>
      </Card>

      <Button onClick={handleSave} disabled={saving} className="w-full">
        {saving && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
        <Save className="ml-2 h-4 w-4" />
        ذخیره تنظیمات ردیابی
      </Button>
    </div>
  )
}
