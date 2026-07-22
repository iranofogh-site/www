"use client"

import { useTheme } from "next-themes"
import { useState, useEffect } from "react"
import { Sun, Moon } from "lucide-react"
import { cn } from "@/lib/utils"

export function FloatingThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const id = setTimeout(() => setMounted(true), 0)
    return () => clearTimeout(id)
  }, [])

  if (!mounted) return null

  const isDark = theme === "dark"

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "حالت روشن" : "حالت تاریک"}
      title={isDark ? "حالت روشن" : "حالت تاریک"}
      className={cn(
        "fixed z-50 hidden size-12 items-center justify-center rounded-full shadow-lg ring-2 ring-white transition-all duration-300 hover:scale-110",
        "bg-gradient-to-br from-violet-600 to-purple-600 text-white shadow-violet-500/30",
        "bottom-48 left-1/2 -translate-x-1/2",
      )}
    >
      {isDark ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  )
}
