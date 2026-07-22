"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface DragScrollProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

export const DragScroll = React.forwardRef<HTMLDivElement, DragScrollProps>(
  function DragScroll({ children, className, ...props }, ref) {
    const innerRef = React.useRef<HTMLDivElement>(null)
    const isDown = React.useRef(false)
    const startX = React.useRef(0)
    const startScroll = React.useRef(0)
    const moved = React.useRef(false)

    const setRef = (node: HTMLDivElement | null) => {
      innerRef.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node
    }

    const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      const el = innerRef.current
      if (!el) return
      if (e.pointerType === "mouse" && e.button !== 0) return
      isDown.current = true
      moved.current = false
      startX.current = e.clientX
      startScroll.current = el.scrollLeft
      el.setPointerCapture?.(e.pointerId)
    }

    const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      const el = innerRef.current
      if (!el || !isDown.current) return
      const dx = e.clientX - startX.current
      if (Math.abs(dx) > 4) moved.current = true
      el.scrollLeft = startScroll.current - dx
    }

    const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
      const el = innerRef.current
      isDown.current = false
      el?.releasePointerCapture?.(e.pointerId)
    }

    const onClickCapture = (e: React.MouseEvent) => {
      if (moved.current) {
        e.preventDefault()
        e.stopPropagation()
      }
    }

    return (
      <div
        ref={setRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={onClickCapture}
        className={cn(
          "flex gap-2 overflow-x-auto overflow-y-hidden snap-x snap-mandatory pb-2 scrollbar-hide cursor-grab active:cursor-grabbing select-none",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    )
  },
)
