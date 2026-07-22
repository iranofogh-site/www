"use client"

import * as React from "react"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Icon } from "@/components/icon"
import { categories, brands } from "@/data/site-data"
import type { CategoryId } from "@/lib/types"
import { cn } from "@/lib/utils"
import { Search, RotateCcw } from "lucide-react"

const PRICE_MIN = 0
const PRICE_STEP = 500_000

interface ProductFiltersProps {
  initialCategory?: CategoryId | "all"
  initialSearch?: string
  initialMinPrice?: number
  initialMaxPrice?: number
  initialBrand?: string
  initialInStock?: boolean
  initialDiscounted?: boolean
  onFilterChange?: (filters: FilterState) => void
  className?: string
}

export interface FilterState {
  category: CategoryId | "all"
  search: string
  priceMin: number
  priceMax: number
  priceCeiling: number
  brand: string
  inStock: boolean
  discounted: boolean
}

export function ProductFilters({
  initialCategory = "all",
  initialSearch = "",
  initialMinPrice = PRICE_MIN,
  initialMaxPrice = PRICE_MIN,
  initialBrand = "all",
  initialInStock = false,
  initialDiscounted = false,
  onFilterChange,
  className,
}: ProductFiltersProps) {
  const [search, setSearch] = React.useState(initialSearch)
  const [submittedSearch, setSubmittedSearch] = React.useState(initialSearch)
  const [category, setCategory] = React.useState<CategoryId | "all">(initialCategory)
  const [priceRange, setPriceRange] = React.useState<[number, number]>([
    initialMinPrice,
    initialMaxPrice,
  ])
  const [priceCeiling, setPriceCeiling] = React.useState(initialMaxPrice > 0 ? initialMaxPrice : PRICE_STEP)
  const [brand, setBrand] = React.useState(initialBrand)
  const [inStock, setInStock] = React.useState(initialInStock)
  const [discounted, setDiscounted] = React.useState(initialDiscounted)

  const emitChange = React.useCallback(
    (next: FilterState) => {
      onFilterChange?.(next)
    },
    [onFilterChange],
  )

  React.useEffect(() => {
    emitChange({
      category,
      search: submittedSearch,
      priceMin: priceRange[0],
      priceMax: priceRange[1],
      priceCeiling,
      brand,
      inStock,
      discounted,
    })
  }, [category, submittedSearch, priceRange, priceCeiling, brand, inStock, discounted, emitChange])

  const handleReset = React.useCallback(() => {
    setSearch("")
    setSubmittedSearch("")
    setCategory("all")
    setPriceRange([PRICE_MIN, PRICE_STEP])
    setPriceCeiling(PRICE_STEP)
    setBrand("all")
    setInStock(false)
    setDiscounted(false)
  }, [])

  return (
    <div className={cn("space-y-1", className)}>
      {/* Search */}
      <Accordion type="multiple" defaultValue={["search", "category"]} className="w-full">
        <AccordionItem value="search" className="rounded-xl border border-slate-200 bg-white">
          <AccordionTrigger className="gap-2 rounded-xl px-3.5 py-2.5 text-[13px] font-bold text-slate-800 hover:no-underline">
            <span className="flex items-center gap-2">
              <Icon name="Search" size={14} className="text-slate-500" />
              جستجوی محصول
            </span>
          </AccordionTrigger>
          <AccordionContent className="px-3.5 pb-3 pt-1">
            <div className="flex gap-2">
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    setSubmittedSearch(search)
                    emitChange({
                      category,
                      search,
                      priceMin: priceRange[0],
                      priceMax: priceRange[1],
                      priceCeiling,
                      brand,
                      inStock,
                      discounted,
                    })
                  }
                }}
                placeholder="نام محصول را جستجو کنید…"
                className="h-9 text-xs"
              />
              <Button
                size="sm"
                variant="default"
                className="gap-1.5 bg-gradient-to-l from-violet-600 to-purple-600 text-white"
                onClick={() => {
                  setSubmittedSearch(search)
                  emitChange({
                    category,
                    search,
                    priceMin: priceRange[0],
                    priceMax: priceRange[1],
                    priceCeiling,
                    brand,
                    inStock,
                    discounted,
                  })
                }}
              >
                <Search className="size-3.5" />
                جستجو
              </Button>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Category */}
        <AccordionItem value="category" className="rounded-xl border border-slate-200 bg-white">
          <AccordionTrigger className="gap-2 rounded-xl px-3.5 py-2.5 text-[13px] font-bold text-slate-800 hover:no-underline">
            <span className="flex items-center gap-2">
              <Icon name="LayoutGrid" size={14} className="text-slate-500" />
              دسته‌بندی
            </span>
          </AccordionTrigger>
          <AccordionContent className="space-y-0.5 px-2 pb-2 pt-1">
            <button
              type="button"
              onClick={() => setCategory("all")}
              className={cn(
                "flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                category === "all"
                  ? "bg-primary/10 text-primary"
                  : "text-slate-600 hover:bg-slate-50",
              )}
            >
              <Icon name="Store" size={13} />
              همه دسته‌ها
            </button>
             {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id as CategoryId)}
                className={cn(
                  "flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                  category === cat.id
                    ? "bg-primary/10 text-primary"
                    : "text-slate-600 hover:bg-slate-50",
                )}
              >
                <span
                  className={cn(
                    "grid size-5 place-items-center rounded text-white",
                    cat.color,
                  )}
                >
                  <Icon name={cat.icon} size={10} />
                </span>
                {cat.name}
              </button>
            ))}
          </AccordionContent>
        </AccordionItem>

        {/* Price Range */}
        <AccordionItem value="price" className="rounded-xl border border-slate-200 bg-white">
          <AccordionTrigger className="gap-2 rounded-xl px-3.5 py-2.5 text-[13px] font-bold text-slate-800 hover:no-underline">
            <span className="flex items-center gap-2">
              <Icon name="Tag" size={14} className="text-slate-500" />
              محدوده قیمت
            </span>
          </AccordionTrigger>
          <AccordionContent className="space-y-3 px-3.5 pb-3 pt-2">
            <Slider
              value={priceRange}
              min={PRICE_MIN}
              max={Math.max(priceCeiling, PRICE_STEP)}
              step={PRICE_STEP}
              onValueChange={(v) => setPriceRange([v[0], v[1]] as [number, number])}
              className="w-full"
            />
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>{Intl.NumberFormat("fa-IR").format(priceRange[0])} تومان</span>
              <span>تا</span>
              <span>{Intl.NumberFormat("fa-IR").format(priceRange[1])} تومان</span>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Brand */}
        <AccordionItem value="brand" className="rounded-xl border border-slate-200 bg-white">
          <AccordionTrigger className="gap-2 rounded-xl px-3.5 py-2.5 text-[13px] font-bold text-slate-800 hover:no-underline">
            <span className="flex items-center gap-2">
              <Icon name="Building2" size={14} className="text-slate-500" />
              برند
            </span>
          </AccordionTrigger>
          <AccordionContent className="space-y-0.5 px-2 pb-2 pt-1">
            <Select value={brand} onValueChange={setBrand}>
              <SelectTrigger className="h-9 text-xs">
                <SelectValue placeholder="همه برندها" />
              </SelectTrigger>
              <SelectContent>
                 <SelectItem value="all">همه برندها</SelectItem>
                 {brands.map((b) => (
                  <SelectItem key={b.id} value={b.id}>
                    {b.nameFa}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </AccordionContent>
        </AccordionItem>

        {/* Availability & Discount */}
        <AccordionItem value="extras" className="rounded-xl border border-slate-200 bg-white">
          <AccordionTrigger className="gap-2 rounded-xl px-3.5 py-2.5 text-[13px] font-bold text-slate-800 hover:no-underline">
            <span className="flex items-center gap-2">
              <Icon name="SlidersHorizontal" size={14} className="text-slate-500" />
              تنظیمات بیشتر
            </span>
          </AccordionTrigger>
          <AccordionContent className="space-y-2 px-3.5 pb-3 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleReset}
              className="w-full gap-1.5 text-xs"
            >
              <RotateCcw className="size-3" />
              بازنشانی فیلترها
            </Button>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  )
}
