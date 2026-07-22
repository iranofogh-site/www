"use client"

import { useState, useEffect } from "react"
import { toast } from "sonner"
import {
  Shield, Save, Loader2, Eye, EyeOff, RefreshCw,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Card, CardContent, CardHeader, CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface SecuritySettings {
  twoFactorAuth: boolean
  maxLoginAttempts: number
  lockoutDuration: number
  sessionTimeout: number
  forceSsl: boolean
  hideAdminPaths: boolean
  disableRegistration: boolean
  enableCaptcha: boolean
  logFailedAttempts: boolean
}

const DEFAULTS: SecuritySettings = {
  twoFactorAuth: false,
  maxLoginAttempts: 5,
  lockoutDuration: 30,
  sessionTimeout: 60,
  forceSsl: true,
  hideAdminPaths: false,
  disableRegistration: false,
  enableCaptcha: false,
  logFailedAttempts: true,
}

export function AdminSecurity() {
  const [form, setForm] = useState<SecuritySettings>(DEFAULTS)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch("/api/admin/security")
      .then((r) => r.json())
      .then((d) => { if (d.security) setForm({ ...DEFAULTS, ...d.security }) })
      .finally(() => setLoading(false))
  }, [])

  async function handleSave() {
    setSaving(true)
    try {
      const res = await fetch("/api/admin/security", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      if (res.ok) toast.success("تنظیمات امنیتی ذخیره شد")
      else toast.error("خطا در ذخیره")
    } catch { toast.error("خطا در ارتباط") }
    finally { setSaving(false) }
  }

  if (loading) {
    return <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin" /></div>
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h2 className="flex items-center gap-2 text-xl font-bold">
        <Shield className="h-5 w-5" /> تنظیمات امنیتی
      </h2>

      <Card>
        <CardHeader><CardTitle className="text-sm">احراز هویت و ورود</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div><Label>احراز هویت دو مرحله‌ای (2FA)</Label><p className="text-xs text-muted-foreground">ارسال کد تأیید به ایمیل یا موبایل</p></div>
            <Switch checked={form.twoFactorAuth} onCheckedChange={(v) => setForm({ ...form, twoFactorAuth: v })} />
          </div>
          <div className="flex items-center justify-between">
            <div><Label>ثبت‌نام کاربر جدید</Label><p className="text-xs text-muted-foreground">امکان ثبت‌نام برای کاربران جدید</p></div>
            <Switch checked={!form.disableRegistration} onCheckedChange={(v) => setForm({ ...form, disableRegistration: !v })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label>حداکثر تلاش ورود</Label>
              <Input type="number" value={form.maxLoginAttempts} onChange={(e) => setForm({ ...form, maxLoginAttempts: parseInt(e.target.value) || 5 })} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>مدت قفل (دقیقه)</Label>
              <Input type="number" value={form.lockoutDuration} onChange={(e) => setForm({ ...form, lockoutDuration: parseInt(e.target.value) || 30 })} />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>مدت زمان نشست (دقیقه)</Label>
            <Input type="number" value={form.sessionTimeout} onChange={(e) => setForm({ ...form, sessionTimeout: parseInt(e.target.value) || 60 })} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-sm">حفاظت و حریم خصوصی</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div><Label>اجبار HTTPS</Label><p className="text-xs text-muted-foreground">هدایت خودکار به نسخه امن</p></div>
            <Switch checked={form.forceSsl} onCheckedChange={(v) => setForm({ ...form, forceSsl: v })} />
          </div>
          <div className="flex items-center justify-between">
            <div><Label>مخفی‌سازی مسیر ادمین</Label><p className="text-xs text-muted-foreground">تغییر مسیر پیش‌فرض /admin</p></div>
            <Switch checked={form.hideAdminPaths} onCheckedChange={(v) => setForm({ ...form, hideAdminPaths: v })} />
          </div>
          <div className="flex items-center justify-between">
            <div><Label>کپچا در فرم‌ها</Label><p className="text-xs text-muted-foreground">فعال‌سازی reCAPTCHA در فرم‌های ورود و ثبت‌نام</p></div>
            <Switch checked={form.enableCaptcha} onCheckedChange={(v) => setForm({ ...form, enableCaptcha: v })} />
          </div>
          <div className="flex items-center justify-between">
            <div><Label>ثبت تلاش‌های ناموفق</Label><p className="text-xs text-muted-foreground">ذخیره لاگ تلاش‌های ناموفق ورود</p></div>
            <Switch checked={form.logFailedAttempts} onCheckedChange={(v) => setForm({ ...form, logFailedAttempts: v })} />
          </div>
        </CardContent>
      </Card>

      <Button onClick={handleSave} disabled={saving} className="w-full">
        {saving && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
        <Save className="ml-2 h-4 w-4" />
        ذخیره تنظیمات امنیتی
      </Button>
    </div>
  )
}
