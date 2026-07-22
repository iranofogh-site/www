"use client"

import * as React from "react"
import { motion } from "framer-motion"

import type { Product } from "@/lib/types"
import { cn } from "@/lib/utils"
import { Icon } from "@/components/icon"
import { ProductCard } from "@/components/product-card"
import { DragScroll } from "@/components/drag-scroll"
import Link from "next/link"
import { useRouter } from "next/navigation"

interface ProductCarouselProps {
  title: string
  subtitle?: string
  products: Product[]
  icon?: string
  viewAllHref?: string
  className?: string
  action?: React.ReactNode
  cardClassName?: string
  timer?: React.ReactNode
}

export function ProductCarousel({
  title,
  subtitle,
  products,
  icon = "Bot",
  viewAllHref,
  className,
  action,
  cardClassName,
  timer,
}: ProductCarouselProps) {
  const router = useRouter()
  const trackRef = React.useRef<HTMLDivElement>(null)
  const handleCardClick = React.useCallback(
    (slug?: string) => {
      if (!slug) return
      router.push(`/products/${slug}`)
      window.scrollTo({ top: 0, behavior: "smooth" })
    },
    [router]
  )

  if (products.length === 0) return null

  const scroll = (dir: "left" | "right") => {
    if (!trackRef.current) return
    const amount = 300
    trackRef.current.scrollBy({
      left: dir === "left" ? -amount : amount,
      behavior: "smooth",
    })
  }

  return (
    <section className={cn("w-full px-4 sm:px-6 lg:px-8", className)}>
      {/* Header */}
      <div className="mb-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Icon name={icon} size={22} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground sm:text-xl">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-muted-foreground sm:text-sm">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {timer && <div className="shrink-0">{timer}</div>}

        <div className="flex items-center gap-2">
          {/* Navigation arrows */}
          <button
            type="button"
            onClick={() => scroll("right")}
            className="hidden size-9 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm transition-colors hover:bg-primary hover:text-primary-foreground sm:inline-flex"
            aria-label="قبلی"
          >
            <Icon name="ChevronRight" size={18} />
          </button>
          <button
            type="button"
            onClick={() => scroll("left")}
            className="hidden size-9 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm transition-colors hover:bg-primary hover:text-primary-foreground sm:inline-flex"
            aria-label="بعدی"
          >
            <Icon name="ChevronLeft" size={18} />
          </button>
          {action}
          {viewAllHref ? (
            <Link
              href={viewAllHref}
              className="hidden text-sm font-medium text-primary transition-colors hover:text-primary/80 sm:inline-flex items-center gap-1"
            >
              <span>مشاهده همه</span>
              <Icon name="ChevronLeft" size={18} />
            </Link>
          ) : (
            <span className="hidden text-sm font-medium text-primary sm:inline-flex items-center gap-1">
              مشاهده همه
              <Icon name="ChevronLeft" size={18} />
            </span>
          )}
        </div>
      </div>

      {/* Track */}
      <DragScroll ref={trackRef}>
        {products.map((p, i) => (
          <div
            key={p.id}
            className="snap-start shrink-0"
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.3, delay: Math.min(i * 0.04, 0.3) }}
              className="w-[240px] h-full"
            >
              <Link href={`/products/${p.slug}`} className="block h-full">
                <ProductCard product={p} className={cardClassName} />
              </Link>
            </motion.div>
          </div>
        ))}
      </DragScroll>
    </section>
  )
}
