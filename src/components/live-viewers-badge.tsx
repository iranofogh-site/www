"use client"

import * as React from "react"
import { Eye } from "lucide-react"
import { cn, toPersianDigits } from "@/lib/utils"

function randomBetween(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

interface LiveViewersBadgeProps {
  className?: string
}

export function LiveViewersBadge({ className }: LiveViewersBadgeProps) {
  const [viewers] = React.useState(() => randomBetween(3, 27))

  return (
    <div
      className={cn(
        "flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10px] font-medium text-emerald-600 ring-1 ring-emerald-500/20",
        className,
      )}
    >
      <span className="relative flex size-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
      </span>
      <Eye className="size-3" />
      {toPersianDigits(viewers)} نفر در حال مشاهده
    </div>
  )
}
