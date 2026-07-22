"use client"

import { useEffect, useRef, useState } from "react"
import { useInView } from "framer-motion"
import { toPersianDigits } from "@/lib/utils"

const persianDigitMap: Record<string, number> = {
  "۰": 0,
  "۱": 1,
  "۲": 2,
  "۳": 3,
  "۴": 4,
  "۵": 5,
  "۶": 6,
  "۷": 7,
  "۸": 8,
  "۹": 9,
}

/** Parse a string that may contain Persian or Latin digits into a number. */
export function parsePersianNumber(input: string): number {
  let n = 0
  let foundDigit = false
  for (const ch of input) {
    if (persianDigitMap[ch] !== undefined) {
      n = n * 10 + persianDigitMap[ch]
      foundDigit = true
    } else if (ch >= "0" && ch <= "9") {
      n = n * 10 + Number(ch)
      foundDigit = true
    }
  }
  return foundDigit ? n : 0
}

/**
 * Animate a number from 0 to `target` once `active` becomes true.
 * Returns the current value formatted with Persian digits.
 */
export function useCountUp(target: number, active: boolean, duration = 1600): string {
  const [value, setValue] = useState(0)
  const startedRef = useRef(false)

  useEffect(() => {
    if (!active || startedRef.current) return
    startedRef.current = true
    let raf = 0
    const t0 = performance.now()
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration)
      // ease-out cubic
      const eased = 1 - Math.pow(1 - p, 3)
      setValue(Math.round(target * eased))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [active, target, duration])

  return toPersianDigits(value)
}

/**
 * Convenience hook that triggers count-up when the returned ref enters the viewport.
 */
export function useInViewCountUp(): { ref: React.RefObject<HTMLDivElement | null>; active: boolean } {
  const ref = useRef<HTMLDivElement | null>(null)
  const inView = useInView(ref, { once: true, amount: 0.3 })
  return { ref, active: inView }
}
