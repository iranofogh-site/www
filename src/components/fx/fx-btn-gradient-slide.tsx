import * as React from "react"
import { cn } from "@/lib/utils"

interface FxBtnGradientSlideProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode
}

export function FxBtnGradientSlide({ children, className, ...props }: FxBtnGradientSlideProps) {
  return (
    <button className={cn("fx-btn-gradient-slide", className)} {...props}>
      {children}
    </button>
  )
}
