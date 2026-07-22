"use client"

import * as React from "react"
import { Globe } from "lucide-react"

export function LanguageSwitcher() {
  const [locale, setLocale] = React.useState<"fa" | "en">("fa")

  React.useEffect(() => {
    const saved = document.cookie
      .split("; ")
      .find((row) => row.startsWith("NEXT_LOCALE="))
      ?.split("=")[1]
    if (saved === "en" || saved === "fa") {
      const id = setTimeout(() => setLocale(saved), 0)
      return () => clearTimeout(id)
    }
  }, [])

  const toggleLocale = () => {
    const newLocale = locale === "fa" ? "en" : "fa"
    document.cookie = `NEXT_LOCALE=${newLocale}; path=/; max-age=31536000`
    setLocale(newLocale)
    window.location.reload()
  }

  return (
    <button
      type="button"
      onClick={toggleLocale}
      className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium shadow-xs hover:shadow-sm hover:bg-slate-100 transition-shadow"
      aria-label={locale === "fa" ? "English" : "فارسی"}
    >
      <Globe className="size-4 text-slate-500" />
      {locale === "fa" ? "EN" : "FA"}
    </button>
  )
}