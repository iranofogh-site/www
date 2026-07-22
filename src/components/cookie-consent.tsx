"use client"

import { useEffect, useState } from "react"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

const COOKIE_CONSENT_KEY = "iran-ofogh-cookie-consent"

interface CookiePrefs {
  necessary: boolean
  analytics: boolean
  marketing: boolean
}

export function CookieConsent() {
  return null
  const [visible, setVisible] = useState(false)
  const [showDetails, setShowDetails] = useState(false)
  const [prefs, setPrefs] = useState<CookiePrefs>({
    necessary: true,
    analytics: true,
    marketing: false,
  })

  useEffect(() => {
    const stored = localStorage.getItem(COOKIE_CONSENT_KEY)
    if (!stored) {
      const id = setTimeout(() => setVisible(true), 0)
      return () => clearTimeout(id)
    }
  }, [])

  function acceptAll() {
    const all: CookiePrefs = { necessary: true, analytics: true, marketing: true }
    localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(all))
    applyPrefs(all)
    setVisible(false)
  }

  function acceptNecessary() {
    const minimal: CookiePrefs = { necessary: true, analytics: false, marketing: false }
    localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(minimal))
    applyPrefs(minimal)
    setVisible(false)
  }

  function savePrefs() {
    localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(prefs))
    applyPrefs(prefs)
    setVisible(false)
  }

  function applyPrefs(prefs: CookiePrefs) {
    if (prefs.analytics && typeof window !== "undefined" && (window as any).gtag) {
      (window as any).gtag("consent", "update", {
        analytics_storage: "granted",
      })
    }
  }

  if (!visible) return null

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background/95 backdrop-blur-sm shadow-2xl">
      <div className="mx-auto max-w-7xl px-4 py-4">
        {!showDetails ? (
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium">🍪 تنظیمات کوکی</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                برای بهبود تجربه شما از کوکی استفاده می‌کنیم. با ادامه مرور سایت، با سیاست کوکی موافقت می‌کنید.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => setShowDetails(true)} className="text-xs">
                تنظیمات
              </Button>
              <Button variant="outline" size="sm" onClick={acceptNecessary} className="text-xs">
                فقط ضروری
              </Button>
              <Button size="sm" onClick={acceptAll} className="bg-primary text-xs">
                پذیرش همه
              </Button>
              <button
                onClick={() => setVisible(false)}
                className="mr-1 rounded-full p-1 text-muted-foreground hover:bg-muted transition-colors"
                aria-label="بستن"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">🍪 تنظیمات پیشرفته کوکی</p>
              <button
                onClick={() => setShowDetails(false)}
                className="rounded-full p-1 text-muted-foreground hover:bg-muted transition-colors"
                aria-label="بستن جزئیات"
              >
                <X size={16} />
              </button>
            </div>
            <div className="space-y-2">
              <label className="flex items-center justify-between rounded-lg border bg-card p-3">
                <div>
                  <p className="text-sm font-medium">کوکی‌های ضروری</p>
                  <p className="text-xs text-muted-foreground">برای عملکرد صحیح سایت لازم هستند و قابل غیرفعال‌سازی نیستند.</p>
                </div>
                <input type="checkbox" checked={prefs.necessary} disabled className="size-4 accent-primary" />
              </label>
              <label className="flex items-center justify-between rounded-lg border bg-card p-3">
                <div>
                  <p className="text-sm font-medium">کوکی‌های تحلیلی</p>
                  <p className="text-xs text-muted-foreground">به ما در تحلیل بازدید و بهبود سایت کمک می‌کنند.</p>
                </div>
                <input
                  type="checkbox"
                  checked={prefs.analytics}
                  onChange={(e) => setPrefs((p) => ({ ...p, analytics: e.target.checked }))}
                  className="size-4 accent-primary"
                />
              </label>
              <label className="flex items-center justify-between rounded-lg border bg-card p-3">
                <div>
                  <p className="text-sm font-medium">کوکی‌های بازاریابی</p>
                  <p className="text-xs text-muted-foreground">برای نمایش تبلیغات مرتبط استفاده می‌شوند.</p>
                </div>
                <input
                  type="checkbox"
                  checked={prefs.marketing}
                  onChange={(e) => setPrefs((p) => ({ ...p, marketing: e.target.checked }))}
                  className="size-4 accent-primary"
                />
              </label>
            </div>
            <div className="flex items-center justify-between">
              <Link href="/privacy" className="text-xs text-primary hover:underline">
                سیاست حریم خصوصی
              </Link>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={acceptNecessary} className="text-xs">
                  فقط ضروری
                </Button>
                <Button size="sm" onClick={savePrefs} className="bg-primary text-xs">
                  ذخیره تنظیمات
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
