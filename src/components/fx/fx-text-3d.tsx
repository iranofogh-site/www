import * as React from "react"
import { cn } from "@/lib/utils"

interface FxText3DProps {
  children: React.ReactNode
  className?: string
  as?: "h1" | "h2" | "h3" | "span" | "div"
}

export function FxText3D({ children, className, as = "span" }: FxText3DProps) {
  const Comp = as
  return (
    <Comp className={cn("fx-text-3d", className)}>
      {children}
    </Comp>
  )
}
