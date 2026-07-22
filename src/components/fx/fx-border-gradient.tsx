import * as React from "react"
import { cn } from "@/lib/utils"

interface FxBorderGradientProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

export function FxBorderGradient({ children, className, ...props }: FxBorderGradientProps) {
  return (
    <div className={cn("fx-border-gradient", className)} {...props}>
      {children}
    </div>
  )
}
