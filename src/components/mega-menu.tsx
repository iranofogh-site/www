"use client"

import * as React from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronLeft, Flame, ArrowLeft, Briefcase, LayoutGrid, Star } from "lucide-react"
import { Icon } from "@/components/icon"
import { Button } from "@/components/ui/button"
import { getProductsByCategory } from "@/data/products"
import { brands, categories } from "@/data/site-data"
import { cn, toPersianDigits } from "@/lib/utils"
import type { CategoryId } from "@/lib/types"

interface MegaMenuProps {
  category: CategoryId
  open: boolean
  onClose: () => void
}

export function MegaMenu({ category, open, onClose }: MegaMenuProps) {
  const cat = categories.find((c) => c.id === category)
  // Product TYPES: distinct subCategory values for this category's products
  const types = React.useMemo(
    () =>
      Array.from(
        new Set(getProductsByCategory(category).map((p) => p.subCategory)),
      ).slice(0, 8),
    [category],
  )
  const categoryBrands = brands.filter(
    (b) => b.category === category || b.category === "multi",
  )

  const handleViewAll = () => {
    onClose()
    window.location.href = `/category/${category}`
  }

  const handleNavigate = (href: string) => {
    onClose()
    window.location.href = href
  }

  if (!cat) return null

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="absolute right-0 top-full z-50 mt-1 w-[min(38rem,calc(100vw-2rem))]"
          onMouseLeave={onClose}
        >
          <div className="overflow-hidden rounded-lg border border-slate-200/80 bg-white shadow-xl ring-1 ring-black/5">
            <div className="grid grid-cols-1 md:grid-cols-[8.5rem_1fr_1fr]">
              {/* Left column: category info */}
              <motion.div
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.04, duration: 0.25 }}
                className={cn(
                  "relative flex flex-col justify-between gap-2 bg-gradient-to-br p-2.5 text-white",
                  cat.color,
                )}
              >
                <div className="relative z-10">
                  <div className="mb-1.5 inline-flex rounded-md bg-white/15 p-1 ring-1 ring-white/25 backdrop-blur-sm">
                    <Icon name={cat.icon} size={16} />
                  </div>
                  <h3 className="text-sm font-bold">{cat.name}</h3>
                  <p className="mt-0.5 text-[10px] font-medium text-white/85">
                    {cat.tagline}
                  </p>
                  <p className="mt-1.5 text-[9px] leading-3.5 text-white/80 line-clamp-3">
                    {cat.description}
                  </p>
                </div>
                 <Button
                   type="button"
                   onClick={handleViewAll}
                   className="group relative z-10 w-fit gap-0.5 bg-white/95 text-slate-900 hover:bg-white"
                   size="sm"
                 >
                   مشاهده همه
                   <ChevronLeft className="size-3 transition-transform group-hover:-translate-x-0.5" />
                 </Button>
                 <a
                   href="/portfolio"
                   onClick={(e) => {
                     e.preventDefault()
                     handleNavigate("/portfolio")
                   }}
                   className="relative z-10 mt-1.5 inline-flex w-fit items-center gap-1 text-[10px] font-medium text-white/90 underline-offset-2 transition-colors hover:text-white hover:underline"
                 >
                    <Briefcase className="size-3" />
                    نمونه کارها
                 </a>
                {/* decorative */}
                <div className="pointer-events-none absolute -bottom-3 -left-3 opacity-15">
                  <Icon name={cat.icon} size={70} />
                </div>
              </motion.div>

              {/* Middle column: product TYPES */}
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08, duration: 0.25 }}
                className="p-2.5"
              >
                <p className="mb-1.5 flex items-center gap-1 text-[10px] font-semibold text-slate-500">
                  <Icon name="LayoutGrid" size={11} />
                  انواع محصول
                </p>
                <ul className="grid grid-cols-1 gap-1">
                  {types.map((t, idx) => (
                    <motion.li
                      key={t}
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.12 + idx * 0.05, duration: 0.22 }}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          handleNavigate(`/products?category=${category}`)
                        }
                        className="group flex w-full items-center justify-between rounded-md p-1 text-right transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                      >
                        <span className="text-[11px] font-medium text-slate-800 group-hover:text-primary">
                          {t}
                        </span>
                        <ChevronLeft className="size-3 text-slate-400 transition-transform group-hover:-translate-x-0.5" />
                      </button>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>

              {/* Right column: TOP BRANDS */}
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.14, duration: 0.25 }}
                className="border-t border-slate-100 p-2.5 md:border-r md:border-t-0"
              >
                <p className="mb-1.5 flex items-center gap-1 text-[10px] font-semibold text-slate-500">
                  <Icon name="Star" size={11} />
                  برندهای برتر
                </p>
                <div className="flex flex-wrap gap-1">
                  {categoryBrands.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() =>
                        handleNavigate(`/products?category=${category}`)
                      }
                      className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[9px] font-medium text-slate-700 transition-colors hover:border-primary/40 hover:text-primary"
                    >
                      {b.nameFa ?? b.name}
                    </button>
                  ))}
                </div>
                <Button
                  type="button"
                  onClick={handleViewAll}
                  className="group relative z-10 mt-2 w-fit gap-0.5 bg-white/95 text-slate-900 hover:bg-white"
                  size="sm"
                >
                  مشاهده همه
                  <ChevronLeft className="size-3 transition-transform group-hover:-translate-x-0.5" />
                </Button>
              </motion.div>
            </div>

            {/* Discount label above the promo banner */}
            <p className="mb-1 text-right text-[11px] font-extrabold text-rose-600">
              تخفیف
            </p>

            {/* Promotional banner at the bottom */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.24, duration: 0.25 }}
              className="relative flex items-center justify-between gap-2 overflow-hidden bg-gradient-to-l from-amber-500 via-orange-500 to-rose-500 px-2.5 py-1.5"
            >
              {/* Decorative shapes */}
              <div className="pointer-events-none absolute -right-4 -top-6 size-12 rounded-full bg-white/15 blur-xl" />
              <div className="pointer-events-none absolute -left-2 -bottom-8 size-16 rounded-full bg-white/10 blur-2xl" />

              <div className="relative flex items-center gap-1.5 text-white">
                <span className="grid size-5 place-items-center rounded bg-white/20 ring-1 ring-white/30">
                  <Flame className="size-3" />
                </span>
                <div>
                  <p className="text-[11px] font-extrabold leading-none">
                    تا {toPersianDigits(30)}٪ تخفیف
                  </p>
                  <p className="mt-0.5 text-[8px] text-white/90">
                    روی محصولات منتخب این دسته — فرصت محدود
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleViewAll}
                className="relative inline-flex items-center gap-0.5 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-amber-700 shadow-sm transition-transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                مشاهده همه
                <ArrowLeft className="size-2.5" />
              </button>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
