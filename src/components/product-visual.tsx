"use client"

import * as React from "react"
import Image from "next/image"
import { Icon } from "@/components/icon"
import { cn } from "@/lib/utils"
import type { CategoryId } from "@/lib/types"

interface ProductVisualProps {
  category: CategoryId
  brand: string
  name: string
  subCategory?: string
  image?: string
  className?: string
  size?: "sm" | "md" | "lg" | "xl"
  showGlow?: boolean
  square?: boolean
  hidePills?: boolean
  priority?: boolean
}

const fallbackConfig = {
  icon: "Package",
  gradient: "from-gray-400 via-gray-500 to-gray-600",
  glow: "bg-gray-400/30",
  pattern: "radial-gradient(circle, rgba(128,128,128,0.2), transparent 70%)",
}

const categoryConfig: Record<
  CategoryId,
  { icon: string; gradient: string; glow: string; pattern: string }
> = {
  projector: {
    icon: "Projector",
    gradient: "from-amber-500 via-orange-500 to-red-500",
    glow: "bg-amber-400/30",
    pattern: "radial-gradient(circle at 70% 30%, rgba(255,255,255,0.25), transparent 50%)",
  },
  security: {
    icon: "Camera",
    gradient: "from-emerald-500 via-teal-500 to-cyan-500",
    glow: "bg-emerald-400/30",
    pattern: "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.22), transparent 55%)",
  },
  solar: {
    icon: "Sun",
    gradient: "from-yellow-400 via-amber-500 to-orange-500",
    glow: "bg-yellow-400/30",
    pattern: "radial-gradient(circle at 50% 20%, rgba(255,255,255,0.3), transparent 55%)",
  },
  pc: {
    icon: "Cpu",
    gradient: "from-rose-500 via-pink-500 to-red-500",
    glow: "bg-rose-400/30",
    pattern: "radial-gradient(circle at 30% 70%, rgba(255,255,255,0.22), transparent 55%)",
  },
}

const sizeMap = {
  sm: { box: "aspect-[4/3] min-h-[100px]", icon: 36, brand: "text-[10px]", name: "text-[11px]" },
  md: { box: "aspect-[4/3] min-h-[140px]", icon: 52, brand: "text-xs", name: "text-xs" },
  lg: { box: "aspect-[16/9] min-h-[180px]", icon: 72, brand: "text-sm", name: "text-sm" },
  xl: { box: "aspect-[16/9] min-h-[220px]", icon: 96, brand: "text-base", name: "text-base" },
}

export function ProductVisual({
  category,
  brand,
  name,
  subCategory,
  image,
  className,
  size = "md",
  showGlow = true,
  square = false,
  hidePills = false,
  priority = false,
}: ProductVisualProps) {
  const cfg = categoryConfig[category] || fallbackConfig
  const s = sizeMap[size]
  const [imgOk, setImgOk] = React.useState(true)
  // Loading state: while the real image hasn't fired onLoad yet, we show a
  // shimmer skeleton under it. When it loads we animate it in (zoom + blur-up).
  const [imgLoaded, setImgLoaded] = React.useState(false)

  const showImage = image && imgOk
  const showFallback = !image || !imgOk

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden bg-gradient-to-br",
        cfg.gradient,
        square ? "aspect-square" : s.box,
        className,
      )}
    >
      {/* Skeleton shimmer — visible only while the image is loading */}
      {showImage && !imgLoaded && (
        <div className="absolute inset-0 z-10 bg-gradient-to-br from-slate-200 via-slate-100 to-slate-200 shimmer-block dark:from-slate-800 dark:via-slate-700 dark:to-slate-800" />
      )}

      {/* Real product image (when available) — zoom-in + blur-up transition */}
      {showImage && (
        <Image
          src={image as string}
          alt={name}
          fill
          priority={priority}
          loading={priority ? undefined : "lazy"}
          decoding={priority ? "sync" : "async"}
          sizes="(max-width: 480px) 50vw, (max-width: 768px) 33vw, (max-width: 1200px) 25vw, 20vw"
          onError={() => setImgOk(false)}
          onLoad={() => setImgLoaded(true)}
          className={cn(
            "object-cover transition-all duration-500 ease-out",
            imgLoaded
              ? "scale-100 blur-0 opacity-100"
              : "scale-105 blur-0 opacity-0",
          )}
        />
      )}

      {/* Gradient fallback decorations (hidden when real image shows) */}
      {showFallback ? (
        <>
          {/* animated gradient shift overlay */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-white/10 opacity-60 [animation:gradient-shift_8s_ease-in-out_infinite]" />
          {/* decorative glow */}
          {showGlow && (
            <div
              className={cn(
                "absolute -top-8 -left-8 h-32 w-32 rounded-full blur-2xl",
                cfg.glow,
              )}
            />
          )}
          {/* pattern overlay */}
          <div className="absolute inset-0" style={{ background: cfg.pattern }} />
          {/* grid texture */}
          <div
            className="absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          />
          {/* big watermark icon */}
          <div className="absolute -bottom-4 -left-4 opacity-20">
            <Icon name={cfg.icon} size={140} className="text-white" />
          </div>
          {/* center icon */}
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-white">
            <div className="rounded-2xl bg-white/15 p-3 backdrop-blur-sm ring-1 ring-white/30">
              <Icon name={cfg.icon} size={s.icon} className="drop-shadow-lg" />
            </div>
          </div>
        </>
      ) : (
        /* subtle gradient overlay at bottom for real images (for brand pill legibility) */
        <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
      )}
      {!hidePills && (
        <>
          {/* brand pill top-right */}
          <div className="absolute right-3 top-3">
            <span
              className={cn(
                "rounded-full bg-black/25 px-2.5 py-1 font-bold text-white backdrop-blur-sm ring-1 ring-white/20",
                s.brand,
              )}
            >
              {brand}
            </span>
          </div>
          {/* subcategory bottom-left */}
          {subCategory && (
            <div className="absolute bottom-3 left-3">
              <span
                className={cn(
                  "rounded-md bg-white/90 px-2 py-0.5 font-medium text-slate-800 shadow-sm",
                  s.brand,
                )}
              >
                {subCategory}
              </span>
            </div>
          )}
        </>
      )}
    </div>
  )
}

/** Small avatar-style badge for product brand (used in compact lists) */
export function BrandBadge({ brand, category, className }: { brand: string; category: CategoryId; className?: string }) {
  const cfg = categoryConfig[category]
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md bg-gradient-to-br px-2 py-0.5 text-[10px] font-bold text-white",
        cfg.gradient,
        className,
      )}
    >
      {brand}
    </span>
  )
}

export { categoryConfig }
