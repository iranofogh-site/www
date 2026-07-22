import * as React from "react"
import { cn } from "@/lib/utils"

interface FxBtnPerspectiveProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode
}

export function FxBtnPerspective({ children, className, ...props }: FxBtnPerspectiveProps) {
  const ref = React.useRef<HTMLButtonElement>(null)

  React.useEffect(() => {
    const el = ref.current
    if (!el) return

    const onMouseMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      const centerX = rect.width / 2
      const centerY = rect.height / 2
      const rotateX = ((y - centerY) / centerY) * -12
      const rotateY = ((x - centerX) / centerX) * 12
      el.style.setProperty("--rx", `${rotateX}deg`)
      el.style.setProperty("--ry", `${rotateY}deg`)
    }

    const onMouseLeave = () => {
      el.style.setProperty("--rx", "0deg")
      el.style.setProperty("--ry", "0deg")
    }

    el.addEventListener("mousemove", onMouseMove)
    el.addEventListener("mouseleave", onMouseLeave)

    return () => {
      el.removeEventListener("mousemove", onMouseMove)
      el.removeEventListener("mouseleave", onMouseLeave)
    }
  }, [])

  return (
    <button
      ref={ref}
      className={cn("fx-btn-perspective", className)}
      {...props}
    >
      {children}
    </button>
  )
}
