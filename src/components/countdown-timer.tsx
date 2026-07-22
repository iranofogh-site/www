"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface CountdownTimerProps {
  variant?: "default" | "white"
  targetDate?: Date
  compact?: boolean
}

export function CountdownTimer({ variant = "default", targetDate, compact = false }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = React.useState<{
    seconds: number
    minutes: number
    hours: number
    days: number
  } | null>(null)
  const [hydrated, setHydrated] = React.useState(false)

  React.useEffect(() => {
    const id1 = setTimeout(() => setHydrated(true), 0)

    const now = Date.now()
    let target = 0

    if (targetDate) {
      target = targetDate.getTime()
    } else {
      const STORAGE_KEY = "io-flash-sale-target"
      const DURATION = 72 * 60 * 60 * 1000
      try {
        const stored = Number(sessionStorage.getItem(STORAGE_KEY))
        if (stored && stored > now) {
          target = stored
        } else {
          target = now + DURATION
          sessionStorage.setItem(STORAGE_KEY, String(target))
        }
      } catch {
        target = now + DURATION
      }
    }

    const tick = () => {
      const diff = Math.max(0, target - Date.now())
      setTimeLeft({
        seconds: Math.floor((diff % 60000) / 1000),
        minutes: Math.floor((diff % 3600000) / 60000),
        hours: Math.floor((diff % 86400000) / 3600000),
        days: Math.floor(diff / 86400000),
      })
    }

    const id2 = setTimeout(tick, 0)
    const interval = setInterval(tick, 1000)
    return () => {
      clearTimeout(id1)
      clearTimeout(id2)
      clearInterval(interval)
    }
  }, [])

  const isWhite = variant === "white"

  const boxClass = isWhite
    ? "bg-white text-slate-800"
    : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"

  const boxPlaceholderClass = isWhite
    ? "bg-white text-slate-500"
    : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"

  const labelClass = isWhite ? "text-white" : "text-slate-400"

  const pad = (n: number) => String(n).padStart(2, "0")

  const units = timeLeft
    ? [
        { value: timeLeft.seconds, label: "ثانیه" },
        { value: timeLeft.minutes, label: "دقیقه" },
        { value: timeLeft.hours, label: "ساعت" },
        { value: timeLeft.days, label: "روز" },
      ]
    : []

  if (compact) {
    const compactBox = isWhite ? "bg-white text-red-600" : "bg-white text-slate-700"
    const compactSep = isWhite ? "text-white" : "text-slate-400"
    if (!hydrated || timeLeft === null) {
      return (
        <div className="flex items-center justify-center gap-1 rounded-lg bg-white/15 px-2 py-1">
          <span className="text-sm font-bold tabular-nums text-white/80">--:--:--:--</span>
        </div>
      )
    }
    return (
      <div className="flex items-center justify-center gap-1 rounded-lg bg-white/15 px-2 py-1">
        {units.map((u, idx) => (
          <span key={u.label} className="flex items-center gap-0.5">
            <span className={cn("flex items-center justify-center rounded-md px-1 text-xs font-black tabular-nums", compactBox)}>
              {pad(u.value)}
            </span>
            {idx < units.length - 1 && (
              <span className={cn("text-sm font-black", compactSep)}>:</span>
            )}
          </span>
        ))}
      </div>
    )
  }

  if (!hydrated || timeLeft === null) {
    return (
      <div className="flex items-center justify-center gap-2 max-w-[760px]">
        {["روز", "ساعت", "دقیقه", "ثانیه"].map((label) => (
          <div key={label} className="flex flex-col items-center">
            <span className={`flex size-14 items-center justify-center rounded-full text-lg font-extrabold ${boxPlaceholderClass}`}>
              --
            </span>
            <span className={`mt-1 text-xs font-bold ${labelClass}`}>{label}</span>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="flex items-center justify-center gap-3 max-w-[760px]">
      {units.map((u) => (
        <div key={u.label} className="flex flex-col items-center">
          <span className={`flex size-14 items-center justify-center rounded-full text-lg font-extrabold ${boxClass}`}>
            {pad(u.value)}
          </span>
          <span className={`mt-1 text-xs font-bold ${labelClass}`}>{u.label}</span>
        </div>
      ))}
    </div>
  )
}
