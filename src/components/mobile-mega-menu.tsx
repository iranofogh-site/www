"use client"

import * as React from "react"
import { Icon } from "@/components/icon"
import { Button } from "@/components/ui/button"
import { getProductsByCategory } from "@/data/products"
import { brands, categories } from "@/data/site-data"
import { cn, toPersianDigits } from "@/lib/utils"
import { useUIStore } from "@/store/ui-store"
import type { CategoryId } from "@/lib/types"

interface MobileMegaMenuProps {
  category: CategoryId
  onClose: () => void
}

export function MobileMegaMenu({ category, onClose }: MobileMegaMenuProps) {
  const setActiveCategory = useUIStore((s) => s.setActiveCategory)
  const setDetail = useUIStore((s) => s.setDetail)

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

  const handleNavigate = (href: string) => {
    onClose()
    window.location.href = href
  }

  const handleViewAll = () => {
    setActiveCategory(category)
    onClose()
    if (typeof window !== "undefined") {
      const el = document.getElementById("products")
      el?.scrollIntoView({ behavior: "smooth" })
    }
  }

  const handlePickProduct = (id: string) => {
    const product = getProductsByCategory(category).find((p) => p.id === id)
    if (product) {
      setDetail(product)
      onClose()
    }
  }

  if (!cat) return null

  return (
    <div>
      {/* Back button */}
      <div className="sticky top-0 z-10 border-b border-slate-100 bg-white p-3">
        <button
          type="button"
          onClick={() => onClose()}
          className="flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-primary"
        >
          <Icon name="ArrowRight" size={16} />
          بازگشت به منو
        </button>
      </div>

      {/* Category header */}
      <div className={cn("p-3 text-white", cat.color)}>
        <div className="flex items-center gap-2">
          <div className="rounded-md bg-white/15 p-1 ring-1 ring-white/25">
            <Icon name={cat.icon} size={18} />
          </div>
          <div>
            <h3 className="text-sm font-bold">{cat.name}</h3>
            <p className="text-[10px] text-white/85">{cat.tagline}</p>
          </div>
        </div>
        <Button
          type="button"
          onClick={handleViewAll}
          className="mt-2 w-full gap-1 bg-white/95 text-slate-900 hover:bg-white text-xs"
          size="sm"
        >
          مشاهده همه محصولات
        </Button>
        <a
          href="/portfolio"
          onClick={(e) => {
            e.preventDefault()
            handleNavigate("/portfolio")
          }}
          className="mt-2 flex w-full items-center justify-center gap-1 rounded-lg bg-white/15 px-3 py-2 text-[11px] font-semibold text-white ring-1 ring-white/25 hover:bg-white/25"
        >
          <Icon name="Briefcase" size={14} />
          نمونه کارها
        </a>
      </div>

      {/* Product TYPES */}
      <div className="p-3">
        <p className="mb-2 flex items-center gap-1 text-[10px] font-semibold text-slate-500">
          <Icon name="LayoutGrid" size={12} />
          انواع محصول
        </p>
        <ul className="grid grid-cols-2 gap-1.5">
          {types.map((t) => (
            <li key={t}>
              <button
                type="button"
                onClick={() => handleNavigate(`/products?category=${category}`)}
                className="flex w-full items-center justify-between rounded-lg border border-slate-100 bg-white p-2 text-right text-[11px] font-medium text-slate-800 transition-colors hover:border-primary/30 hover:bg-slate-50 hover:text-primary"
              >
                <span className="truncate">{t}</span>
                <Icon name="ChevronLeft" size={12} className="text-slate-400" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Brands */}
      <div className="border-t border-slate-100 p-3">
        <p className="mb-1.5 text-[10px] font-semibold text-slate-500">برندهای برتر</p>
         <div className="flex flex-wrap gap-1">
           {categoryBrands.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => handleNavigate(`/products?category=${category}`)}
              className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-700 transition-colors hover:border-primary/40 hover:text-primary"
            >
              {b.nameFa ?? b.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
