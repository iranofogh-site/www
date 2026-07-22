"use client"

import * as React from "react"
import { useEffect, useRef } from "react"

interface AutoRefreshProps {
  /**
   * هش یا شماره نسخه فعلی برنامه (معمولاً از process.env یا package.json می‌آید)
   * مثال: '1.2.3' یا 'build-2026-07-13'
   */
  currentVersion: string
  /**
   * تأخیر قبل از رفرش (به میلی‌ثانیه) - به کاربر فرصت می‌دهد تا اعلان را ببیند
   */
  delay?: number
  /**
   * آیا در حالت توسعه (dev) فعال باشد؟ پیش‌فرض false
   */
  enableInDevelopment?: boolean
  /**
   * کال‌بک قبل از رفرش (برای نمایش Toast یا لاگ)
   */
  onBeforeRefresh?: () => void
}

export function AutoRefresh({
  currentVersion,
  delay = 2000,
  enableInDevelopment = false,
  onBeforeRefresh
}: AutoRefreshProps) {
  const hasRefreshed = useRef(false)

  useEffect(() => {
    // جلوگیری از رفرش در محیط توسعه مگر اینکه صریحاً درخواست شده باشد
    if (process.env.NODE_ENV === 'development' && !enableInDevelopment) {
      console.log('[AutoRefresh] در حالت توسعه غیرفعال است.')
      return
    }

    // بررسی اینکه آیا قبلاً رفرش شده است (برای جلوگیری از رفرش مجدد در صورت بازگشت به صفحه)
    if (hasRefreshed.current) return

    const storedVersion = localStorage.getItem('__app_version')

    // اگر نسخه ذخیره شده با نسخه فعلی فرق داشت، یعنی آپدیت شده است
    if (storedVersion && storedVersion !== currentVersion) {
      hasRefreshed.current = true

      // ذخیره نسخه جدید در localStorage
      localStorage.setItem('__app_version', currentVersion)

      // اگر کال‌بکی تعریف شده، آن را صدا بزن (مثلاً نمایش توستر)
      if (onBeforeRefresh) {
        onBeforeRefresh()
      }

      // منتظر بمان و سپس صفحه را رفرش کن
      const timer = setTimeout(() => {
        window.location.reload()
      }, delay)

      return () => clearTimeout(timer)
    }

    // اگر برای اولین بار است که برنامه لود می‌شود (هیچ نسخه‌ای ذخیره نشده)
    if (!storedVersion) {
      localStorage.setItem('__app_version', currentVersion)
    }
  }, [currentVersion, delay, enableInDevelopment, onBeforeRefresh])

  return null
}