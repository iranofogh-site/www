"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Icon } from "@/components/icon"
import { toPersianDigits } from "@/lib/utils"

interface ProductCountdownProps {
  initialDurationMs?: number
  storageKey?: string
  className?: string
  compact?: boolean
  alwaysShowDays?: boolean
}

export function ProductCountdown({
  initialDurationMs = 8 * 60 * 60 * 1000,
  storageKey = "flash-sale-countdown",
  className,
  compact = false,
  alwaysShowDays = false,
}: ProductCountdownProps) {
  const [timeLeft, setTimeLeft] = React.useState<{
    days: number
    hours: number
    minutes: number
    seconds: number
  } | null>(null)

  React.useEffect(() => {
    const getEndTime = () => {
      if (typeof window === "undefined") return Date.now() + initialDurationMs

      const stored = window.localStorage.getItem(storageKey)
      const parsed = stored ? Number(stored) : NaN

      if (!Number.isNaN(parsed) && parsed > Date.now()) {
        return parsed
      }

      const next = Date.now() + initialDurationMs
      window.localStorage.setItem(storageKey, String(next))
      return next
    }

    let endTime = getEndTime()

    const tick = () => {
      const diff = Math.max(0, endTime - Date.now())
      const days = Math.floor(diff / 86400000)
      const hours = Math.floor((diff % 86400000) / 3600000)
      const minutes = Math.floor((diff % 3600000) / 60000)
      const seconds = Math.floor((diff % 60000) / 1000)
      setTimeLeft({ days, hours, minutes, seconds })

      if (diff === 0) {
        endTime = Date.now() + initialDurationMs
        if (typeof window !== "undefined") {
          window.localStorage.setItem(storageKey, String(endTime))
        }
      }
    }

    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [initialDurationMs, storageKey])

  if (!timeLeft) return null

  const pad = (n: number) => toPersianDigits(String(n).padStart(2, "0"))
  const showDays = alwaysShowDays || timeLeft.days > 0

  const labels = [
    { key: "days", label: "روز", value: timeLeft.days },
    { key: "hours", label: "ساعت", value: timeLeft.hours },
    { key: "minutes", label: "دقیقه", value: timeLeft.minutes },
    { key: "seconds", label: "ثانیه", value: timeLeft.seconds },
  ]

  const unitLabels = [
    { key: "days", label: "روز", value: timeLeft.days },
    { key: "hours", label: "ساعت", value: timeLeft.hours },
    { key: "minutes", label: "دقیقه", value: timeLeft.minutes },
    { key: "seconds", label: "ثانیه", value: timeLeft.seconds },
  ]

  if (compact) {
    const reversed = unitLabels
      .filter((l) => showDays || l.key !== "days")
      .slice()
      .reverse()

    return (
      <div className={cn("flex items-center justify-center gap-1.5 rounded-xl bg-[#E31E24]/10 px-2 py-1.5", className)}>
        <Icon name="Timer" size={14} className="text-[#E31E24]" />
        {reversed.map((l, idx) => {
          const originalIdx = unitLabels.indexOf(l)
          return (
            <div key={l.key} className="flex items-center gap-0.5">
              <span className="flex h-6 min-w-[1.4rem] items-center justify-center rounded-md bg-[#2563EB] px-1 text-[11px] font-black text-white tabular-nums">
                {pad(l.value)}
              </span>
              {idx < reversed.length - 1 && <span className="text-[#2563EB] text-sm font-black">:</span>}
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div className={cn("flex items-center justify-center gap-2 font-bold text-white", className)}>
      {unitLabels
        .filter((l) => showDays || l.key !== "days")
        .map((l, idx) => {
          const shouldReduce = showDays
            ? idx >= 2
            : idx >= 1

          return (
            <div key={l.key} className="flex items-center gap-1.5">
              <div className="flex flex-col items-center gap-1">
                <span className={cn(
                  "flex items-center justify-center rounded-md bg-white/20 text-white backdrop-blur-sm",
                  shouldReduce ? "h-4 w-4 text-[10px] sm:h-5 sm:w-5 sm:text-xs" : "h-6 w-6 text-xs sm:h-7 sm:w-7 sm:text-sm"
                )}>
                  {pad(l.value)}
                </span>
                <span className={cn("font-bold text-white/80", shouldReduce ? "text-[8px] sm:text-[9px]" : "text-[9px] sm:text-[10px]")}>{l.label}</span>
              </div>
              {idx < 3 && <span className={cn("text-white/90", shouldReduce ? "text-xs sm:text-sm" : "text-sm sm:text-base font-black")}>:</span>}
            </div>
          )
        })}
    </div>
  )
}
