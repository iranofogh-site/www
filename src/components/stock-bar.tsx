"use client"

import { cn, toPersianDigits } from "@/lib/utils"

interface StockBarProps {
  stock: number
  max?: number
  className?: string
}

export function StockBar({ stock, max = 50, className }: StockBarProps) {
  const ratio = Math.min(stock / max, 1)
  const pct = Math.round(ratio * 100)

  const color =
    ratio === 0
      ? "bg-red-500"
      : ratio <= 0.2
        ? "bg-amber-500"
        : ratio <= 0.5
          ? "bg-yellow-500"
          : "bg-emerald-500"

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full transition-all duration-500", color)}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-[10px] text-muted-foreground shrink-0">
        {stock > 0
          ? `${toPersianDigits(stock)} عدد در انبار`
          : "ناموجود"}
      </span>
    </div>
  )
}
