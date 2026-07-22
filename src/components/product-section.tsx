"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  PackageSearch,
  LayoutGrid,
  List as ListIcon,
  Star,
  StarHalf,
  ShieldCheck,
  Sun,
  Cpu,
  ShoppingCart,
  Loader2,
} from "lucide-react"
import { toast } from "sonner"

import type { CategoryId, Product } from "@/lib/types"
import {
  cn,
  toPersianDigits,
  formatPrice,
  formatPriceCompact,
  discountPercent,
  renderStars,
} from "@/lib/utils"
import { categories, brands } from "@/data/site-data"
import { Icon } from "@/components/icon"
import { ProductCard } from "@/components/product-card"
import { ProductVisual } from "@/components/product-visual"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import { useUIStore } from "@/store/ui-store"
import { useCartStore } from "@/store/cart-store"
import { useWishlistStore } from "@/store/wishlist-store"
import { useCompareStore } from "@/store/compare-store"
import { useRecentlyViewedStore } from "@/store/recently-viewed-store"

type SortKey = "newest" | "bestseller" | "cheapest" | "priciest" | "popular"
type ViewMode = "grid" | "list"

type ChipKey =
  | "freeShipping"
  | "discounted"
  | "highRated"
  | "warranty"
  | "freeInstall"

interface ChipDef {
  key: ChipKey
  label: string
  icon: string
}


const sortOptions: { value: SortKey; label: string }[] = [
  { value: "newest", label: "جدیدترین" },
  { value: "bestseller", label: "پرفروش‌ترین" },
  { value: "cheapest", label: "ارزان‌ترین" },
  { value: "priciest", label: "گران‌ترین" },
  { value: "popular", label: "پربازدیدترین" },
]

const VIEW_STORAGE_KEY = "io-product-view"

const PRICE_MIN = 0
const PRICE_STEP = 500_000

interface ProductSectionProps {
  title?: string
  products?: Product[]
}

export function ProductSection({ title = "محصولات", products: initialProducts }: ProductSectionProps = {}) {
  const activeCategory = useUIStore((s) => s.activeCategory)
  const setActiveCategory = useUIStore((s) => s.setActiveCategory)

  const [products, setProducts] = React.useState<Product[]>(initialProducts || [])
  const [loading, setLoading] = React.useState(!initialProducts)
  const [searchQuery, setSearchQuery] = React.useState("")

  const [sort, setSort] = React.useState<SortKey>("newest")
  const [inStockOnly, setInStockOnly] = React.useState(false)
  const [discountOnly, setDiscountOnly] = React.useState(false)
  const [priceMax, setPriceMax] = React.useState(() => {
    const base = initialProducts && initialProducts.length > 0
      ? Math.ceil(Math.max(...initialProducts.map((p: Product) => p.price)) / 1_000_000) * 1_000_000
      : PRICE_MIN
    return Math.max(base, PRICE_STEP)
  })

  const [priceRange, setPriceRange] = React.useState<[number, number]>(() => {
    const base = initialProducts && initialProducts.length > 0
      ? Math.ceil(Math.max(...initialProducts.map((p: Product) => p.price)) / 1_000_000) * 1_000_000
      : PRICE_MIN
    const max = Math.max(base, PRICE_STEP)
    return [PRICE_MIN, max]
  })
  const [selectedBrand, setSelectedBrand] = React.useState<string>("all")
  const [productCondition, setProductCondition] = React.useState<"all" | "new" | "used">("all")

  // Scroll-driven progressive reveal: track scroll position and how many
  // rows of products are currently visible (starts at 2 rows).
  const [visibleRows, setVisibleRows] = React.useState(3)
  const [gridCols, setGridCols] = React.useState(4)
  const productScrollRef = React.useRef<HTMLDivElement>(null)

  // Keep a local scroll position for layout decisions.
  const [scrollY, setScrollY] = React.useState(0)

  // Quick filter chips (mock filters) — work alongside existing filters
  const [activeChips, setActiveChips] = React.useState<Set<ChipKey>>(
    () => new Set<ChipKey>(),
  )
  const clearChips = () => setActiveChips(new Set())

  // View mode: persisted in localStorage (defaults to grid; reads after mount
  // to avoid SSR/CSR hydration mismatch).
  const [view, setView] = React.useState<ViewMode>("grid")
  const [showMobileFilters, setShowMobileFilters] = React.useState(false)
  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(VIEW_STORAGE_KEY)
      if (saved === "grid" || saved === "list") setTimeout(() => setView(saved), 0)
    } catch {
      /* ignore */
    }
  }, [])

  const refreshProducts = React.useCallback(() => {
    if (initialProducts) return
    setLoading(true)
    fetch("/api/products")
      .then(r => r.json())
      .then(data => {
        const list = data.products || []
        setProducts(list)
        if (list.length > 0) {
          const max = Math.max(Math.ceil(Math.max(...list.map((p: Product) => p.price)) / 1_000_000) * 1_000_000, PRICE_STEP)
          setPriceMax(max)
          setPriceRange([PRICE_MIN, max])
        }
      })
      .catch(() => { /* ignore fetch error */ })
      .finally(() => setLoading(false))
  }, [initialProducts])

  React.useEffect(() => {
    const id = setTimeout(() => refreshProducts(), 0)
    const handler = () => refreshProducts()
    if (typeof window !== "undefined") {
      window.addEventListener("products-changed", handler as EventListener)
    }
    return () => {
      clearTimeout(id)
      if (typeof window !== "undefined") {
        window.removeEventListener("products-changed", handler as EventListener)
      }
    }
  }, [refreshProducts])

  React.useEffect(() => {
    const handler = (e: Event) => {
      const custom = e as CustomEvent<string>
      setSearchQuery(custom.detail)
    }
    window.addEventListener("applysearch", handler as EventListener)
    return () =>
      window.removeEventListener("applysearch", handler as EventListener)
  }, [])

  // Track the responsive grid column count (used to compute "rows").
  React.useEffect(() => {
    const update = () => {
      const w = window.innerWidth
      setGridCols(w >= 1024 ? 4 : 2)
    }
    update()
    window.addEventListener("resize", update)
    return () => window.removeEventListener("resize", update)
  }, [])
  const setViewMode = (next: ViewMode) => {
    setView(next)
    try {
      window.localStorage.setItem(VIEW_STORAGE_KEY, next)
    } catch {
      /* ignore */
    }
  }

  const tabs: { id: CategoryId | "all"; label: string; icon: string }[] = [
    { id: "all", label: "تازه‌های فروشگاه", icon: "Store" },
        ...categories.map((c) => ({
      id: c.id as CategoryId | "all",
      label: c.name,
      icon: c.icon,
    })),
  ]

  const filtered = React.useMemo<Product[]>(() => {
    let list = products.slice()

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase()
      list = list.filter(
        (p) =>
          p.name?.toLowerCase().includes(q) ||
          p.nameEn?.toLowerCase().includes(q) ||
          p.brand?.toLowerCase().includes(q) ||
          p.subCategory?.toLowerCase().includes(q) ||
          p.shortDesc?.toLowerCase().includes(q),
      )
    }

    if (activeCategory !== "all") {
      list = list.filter((p) => p.category === activeCategory)
    }
    if (inStockOnly) list = list.filter((p) => p.stock > 0)
    if (discountOnly)
      list = list.filter((p) => p.oldPrice && p.oldPrice > p.price)

    // Product condition filter (نو / استوک)
    if (productCondition === "new") {
      list = list.filter((p) => p.isNew)
    } else if (productCondition === "used") {
      list = list.filter((p) => !p.isNew)
    }

    // Filter by brand
    if (selectedBrand !== "all") {
      const brandObj = brands.find((b) => b.id === selectedBrand)
      const brandName = brandObj ? brandObj.name : selectedBrand
      list = list.filter((p) => p.brand.toLowerCase() === brandName.toLowerCase())
    }

    list = list.filter(
      (p) => p.price >= priceRange[0] && p.price <= priceRange[1],
    )

    // Quick chip filters (mock)
    if (activeChips.has("freeShipping")) {
      // Mock: every product qualifies (in a real store, products with
      // free-shipping flag would be filtered here).
      list = list.filter((p) => p.stock > 0)
    }
    if (activeChips.has("discounted")) {
      list = list.filter((p) => p.oldPrice && p.oldPrice > p.price)
    }
    if (activeChips.has("highRated")) {
      list = list.filter((p) => p.rating >= 4)
    }
    if (activeChips.has("warranty")) {
      // Mock: all products have valid warranty — keep all.
      list = list.filter(() => true)
    }
    if (activeChips.has("freeInstall")) {
      // Mock: free installation only for solar and projector categories
      list = list.filter(
        (p) => p.category === "solar" || p.category === "projector",
      )
    }

    switch (sort) {
      case "cheapest":
        list.sort((a, b) => a.price - b.price)
        break
      case "priciest":
        list.sort((a, b) => b.price - a.price)
        break
      case "bestseller":
        list.sort(
          (a, b) =>
            Number(b.bestSeller ?? false) - Number(a.bestSeller ?? false) ||
            b.reviewCount - a.reviewCount,
        )
        break
      case "popular":
        list.sort((a, b) => b.reviewCount - a.reviewCount)
        break
      case "newest":
      default:
        list.sort(
          (a, b) =>
            Number(b.isNew ?? false) - Number(a.isNew ?? false) ||
            b.rating - a.rating,
        )
        break
    }
    return list
  }, [products, activeCategory, inStockOnly, discountOnly, priceRange, sort, activeChips, searchQuery, productCondition])

  // Progressive reveal: show only `visibleRows` rows initially; the rest are
  // revealed as the user scrolls (handled in the scroll effect above).
  const rowSize = view === "list" ? 1 : gridCols
  const visibleCount = Math.min(filtered.length, visibleRows * rowSize)
  const visibleItems = filtered.slice(0, visibleCount)

  // Track scroll position and reveal the next 2 rows as the user scrolls
  // near the bottom of the loaded products. On desktop the products live in
  // their own scroll container; on mobile the window scrolls instead.
  React.useEffect(() => {
    const onScroll = () => {
      setScrollY(window.scrollY || window.pageYOffset || 0)
      const el = productScrollRef.current
      let nearBottom = false
      if (el) {
        nearBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 160
      } else {
        nearBottom =
          window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 800
      }
      if (nearBottom) {
        setVisibleRows((r) =>
          Math.min(r + 2, Math.ceil(filtered.length / gridCols) || r),
        )
      }
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    const el = productScrollRef.current
    el?.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      window.removeEventListener("scroll", onScroll)
      el?.removeEventListener("scroll", onScroll)
    }
  }, [filtered.length, gridCols])

  // Reset the revealed rows whenever the filtered set changes.
  React.useEffect(() => {
    const id = setTimeout(() => setVisibleRows(3), 0)
    return () => clearTimeout(id)
  }, [filtered])

  const resetFilters = () => {
    setSort("newest")
    setInStockOnly(false)
    setDiscountOnly(false)
    setPriceRange([PRICE_MIN, priceMax])
    setActiveCategory("all")
    setProductCondition("all")
    setSearchQuery("")
    clearChips()
  }

  return (
    <section id="products" className="bg-background py-14 sm:py-20">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        {/* Eyebrow + title */}
        <div className="mb-8 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <Icon name="Store" size={14} />
             فروشگاه ایران افق | Iran Ofogh
          </span>
          <h2 className="sr-only">{title}</h2>
        </div>

        {/* Search + product condition tabs */}
        <div className="mb-5 mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Icon
              name="Search"
              size={16}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجو"
              className="h-10 w-full rounded-xl border border-border bg-card pr-10 pl-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-border bg-card p-1">
            <span className="px-2 text-xs font-medium text-muted-foreground">نوع محصول:</span>
            {(
              [
                { id: "all", label: "همه" },
                { id: "new", label: "نو" },
                { id: "used", label: "استوک" },
              ] as const
            ).map((opt) => {
              const active = productCondition === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setProductCondition(opt.id)}
                  aria-pressed={active}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                    active
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="size-8 animate-spin text-violet-600" />
          </div>
        ) : products.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">محصولی یافت نشد</p>
        ) : (
        <div>
        {/* Mobile filter toggle */}
        <div className="mb-3 flex items-center justify-between sm:hidden">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowMobileFilters(!showMobileFilters)}
            className="gap-1.5"
          >
            <Icon name="SlidersHorizontal" size={14} />
            {showMobileFilters ? "مخفی کردن فیلترها" : "فیلترها"}
          </Button>
        </div>

        <hr className="mb-4 border-border/60" />

        <div className="flex flex-col sm:flex-row sm:items-start sm:gap-6 sm:h-[calc(100vh-13rem)]">
          {/* Mobile filter block — hidden unless toggled */}
          <div
            className={cn(
              "sm:hidden",
              showMobileFilters ? "block" : "hidden",
            )}
          >
            <div className="mb-4 rounded-2xl border bg-card p-3 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-medium text-foreground">فیلترها</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={resetFilters}
                  className="gap-1.5 text-xs text-muted-foreground"
                >
                  <Icon name="RefreshCw" size={13} />
                  بازنشانی
                </Button>
              </div>

              <div className="mb-3 flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <Icon name="SlidersHorizontal" size={16} className="text-muted-foreground" />
                  <span className="text-xs font-medium text-muted-foreground">مرتب‌سازی:</span>
                </div>
                <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
                  <SelectTrigger className="h-9 w-full" size="sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {sortOptions.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="mb-3 flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <Icon name="Building2" size={16} className="text-muted-foreground" />
                  <span className="text-xs font-medium text-muted-foreground">برند:</span>
                </div>
                <Select value={selectedBrand} onValueChange={setSelectedBrand}>
                  <SelectTrigger className="h-9 w-full" size="sm">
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
              </div>

              <div className="mb-3 flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <Label className="shrink-0 text-xs text-muted-foreground">قیمت:</Label>
                </div>
                <Slider
                  value={priceRange}
                  min={PRICE_MIN}
                  max={Math.max(priceMax, PRICE_STEP)}
                  step={PRICE_STEP}
                  onValueChange={(v) => setPriceRange([v[0], v[1]] as [number, number])}
                />
                <span className="text-[10px] text-muted-foreground">
                  {formatPriceCompact(priceRange[0])} - {formatPriceCompact(priceRange[1])}
                </span>
              </div>

              <div className="mb-3 flex flex-col gap-2">
                <label className="flex cursor-pointer items-center justify-between gap-2">
                  <span className="text-xs text-muted-foreground">فقط موجودها</span>
                  <Switch
                    checked={inStockOnly}
                    onCheckedChange={setInStockOnly}
                    aria-label="فقط موجودها"
                  />
                </label>
                <label className="flex cursor-pointer items-center justify-between gap-2">
                  <span className="text-xs text-muted-foreground">فقط تخفیف‌دار</span>
                  <div className="flex items-center gap-2">
                    <Icon name="Percent" size={14} className="text-muted-foreground" />
                    <Switch
                      checked={discountOnly}
                      onCheckedChange={setDiscountOnly}
                      aria-label="فقط تخفیف‌دار"
                    />
                  </div>
                </label>
              </div>

              <div className="flex items-center gap-1 rounded-lg border bg-muted/40 p-0.5">
                <button
                  type="button"
                  aria-label="نمای شبکه‌ای"
                  aria-pressed={view === "grid"}
                  onClick={() => setViewMode("grid")}
                  className={cn(
                    "inline-flex size-7 items-center justify-center rounded-md transition-all",
                    view === "grid"
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <LayoutGrid className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label="نمای لیستی"
                  aria-pressed={view === "list"}
                  onClick={() => setViewMode("list")}
                  className={cn(
                    "inline-flex size-7 items-center justify-center rounded-md transition-all",
                    view === "list"
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <ListIcon className="size-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Desktop right vertical filter sidebar */}
          <aside className="hidden sm:block sm:w-52 lg:w-60 sm:shrink-0 sm:self-start">
            <div className="flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-sm sm:sticky sm:top-4 sm:max-h-[calc(100vh-13rem)] sm:overflow-y-auto">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-foreground">فیلترها</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={resetFilters}
                  className="gap-1.5 text-xs text-muted-foreground"
                >
                  <Icon name="RefreshCw" size={13} />
                  بازنشانی
                </Button>
              </div>

              <div className="flex flex-col gap-1">
                {tabs.map((tab) => {
                  const active = activeCategory === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveCategory(tab.id)}
                      className={cn(
                        "flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-colors sm:text-sm",
                        active
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      <span className="flex items-center gap-2">
                        <Icon name={tab.icon} size={15} />
                        {tab.label}
                      </span>
                      {active && (
                        <span className="inline-flex size-2 rounded-full bg-primary" />
                      )}
                    </button>
                  )
                })}
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <Icon name="SlidersHorizontal" size={16} className="text-muted-foreground" />
                  <span className="text-xs font-medium text-muted-foreground">مرتب‌سازی:</span>
                </div>
                <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
                  <SelectTrigger className="h-9 w-full" size="sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {sortOptions.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="h-px bg-border" />

              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <Icon name="Building2" size={16} className="text-muted-foreground" />
                  <span className="text-xs font-medium text-muted-foreground">برند:</span>
                </div>
                <Select value={selectedBrand} onValueChange={setSelectedBrand}>
                  <SelectTrigger className="h-9 w-full" size="sm">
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
              </div>

              <div className="h-px bg-border" />

              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <Label className="shrink-0 text-xs text-muted-foreground">قیمت:</Label>
                </div>
                <Slider
                  value={priceRange}
                  min={PRICE_MIN}
                  max={Math.max(priceMax, PRICE_STEP)}
                  step={PRICE_STEP}
                  onValueChange={(v) => setPriceRange([v[0], v[1]] as [number, number])}
                />
                <span className="text-[11px] text-muted-foreground">
                  {formatPriceCompact(priceRange[0])} - {formatPriceCompact(priceRange[1])}
                </span>
              </div>

              <div className="h-px bg-border" />

              <div className="flex flex-col gap-2">
                <label className="flex cursor-pointer items-center justify-between gap-2">
                  <span className="text-xs text-muted-foreground">فقط موجودها</span>
                  <Switch
                    checked={inStockOnly}
                    onCheckedChange={setInStockOnly}
                    aria-label="فقط موجودها"
                  />
                </label>
                <label className="flex cursor-pointer items-center justify-between gap-2">
                  <span className="text-xs text-muted-foreground">فقط تخفیف‌دار</span>
                  <div className="flex items-center gap-2">
                    <Icon name="Percent" size={14} className="text-muted-foreground" />
                    <Switch
                      checked={discountOnly}
                      onCheckedChange={setDiscountOnly}
                      aria-label="فقط تخفیف‌دار"
                    />
                  </div>
                </label>
              </div>

              <div className="h-px bg-border" />

              <div className="flex items-center gap-1 rounded-lg border bg-muted/40 p-0.5">
                <button
                  type="button"
                  aria-label="نمای شبکه‌ای"
                  aria-pressed={view === "grid"}
                  onClick={() => setViewMode("grid")}
                  className={cn(
                    "inline-flex size-7 items-center justify-center rounded-md transition-all",
                    view === "grid"
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <LayoutGrid className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label="نمای لیستی"
                  aria-pressed={view === "list"}
                  onClick={() => setViewMode("list")}
                  className={cn(
                    "inline-flex size-7 items-center justify-center rounded-md transition-all",
                    view === "list"
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <ListIcon className="size-4" />
                </button>
              </div>
            </div>
          </aside>

            <div
              ref={productScrollRef}
              className="flex-1 sm:h-full sm:overflow-y-auto sm:pr-2"
            >
              {/* Results count */}
              <div className="mb-4 flex items-center justify-between">
                <p className="text-xs text-muted-foreground sm:text-sm">
                  {toPersianDigits(filtered.length)} محصول یافت شد
                  {visibleCount < filtered.length && (
                    <span className="mr-1 inline">
                      {" "}
                      — نمایش {toPersianDigits(visibleCount)} مورد (با اسکرول بیشتر نمایش داده می‌شود)
                    </span>
                  )}
                </p>
                <p className="hidden text-xs text-muted-foreground sm:block">
                  نمایش به‌صورت{" "}
                  <span className="font-medium text-foreground">
                    {view === "grid" ? "شبکه‌ای" : "لیستی"}
                  </span>
                </p>
              </div>


            {/* Grid / List */}
            <AnimatePresence>
              {filtered.length > 0 ? (
                <motion.div
                  key={view}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className={cn(
                    view === "grid"
                      ? "grid grid-cols-2 gap-2 sm:grid-cols-2 sm:gap-3 lg:grid-cols-4 lg:gap-4 xl:grid-cols-4"
                      : "flex flex-col gap-3",
                  )}
                >
                  {visibleItems.map((p, idx) => (
                    <motion.div
                      key={p.id}
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1, transition: { duration: 0 } }}
                      viewport={{ once: false, amount: 0.15, margin: "0px 0px -10% 0px" }}
                      transition={{ duration: 0.4, ease: "easeOut" }}
                    >
                      {view === "grid" ? (
                        <ProductCard product={p} priority={idx < 4} />
                      ) : (
                        <ProductListItem product={p} />
                      )}
                    </motion.div>
                  ))}
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed py-16 text-center"
                >
              <PackageSearch className="size-12 text-muted-foreground/40" />
              <p className="text-base font-medium text-foreground">
                محصولی مطابق فیلترهای شما یافت نشد
              </p>
              <p className="text-sm text-muted-foreground">
                فیلترها را تغییر دهید یا همه محصولات را مشاهده کنید
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={resetFilters}
                className="mt-2"
              >
                <Icon name="RefreshCw" size={14} />
                نمایش همه محصولات
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
          </div>
        </div>
      </div>
    )}
  </div>
  </section>
)
}

/**
 * Horizontal list-row card used in list view.
 * RTL layout: image on the RIGHT, info in the MIDDLE, price+actions on the LEFT.
 * Shows more detail than the grid card: short description, stock status, rating,
 * wishlist/compare quick actions inline.
 */
function ProductListItem({ product }: { product: Product }) {
  const addItem = useCartStore((s) => s.addItem)
  const inWishlist = useWishlistStore((s) =>
    s.items.some((i) => i.productId === product.id),
  )
  const toggleWishlist = useWishlistStore((s) => s.toggleItem)
  const inCompare = useCompareStore((s) =>
    s.items.some((i) => i.productId === product.id),
  )
  const toggleCompare = useCompareStore((s) => s.toggleItem)
  const setDetail = useUIStore((s) => s.setDetail)
  const addRecentlyViewed = useRecentlyViewedStore((s) => s.add)

  const discount = discountPercent(product.price, product.oldPrice)
  const stars = renderStars(product.rating)
  const outOfStock = product.stock <= 0
  const lowStock = product.stock > 0 && product.stock < 10

  // Category-specific rating icons
  const RatingIcon =
    product.category === "security"
      ? ShieldCheck
      : product.category === "solar"
        ? Sun
        : product.category === "pc"
          ? Cpu
          : Star

  const ratingIconColor = "fill-amber-400 text-amber-400"
  const ratingIconColorMuted = "text-muted-foreground/30"

  const openDetail = () => {
    setDetail(product)
    addRecentlyViewed({
      productId: product.id,
      name: product.name,
      brand: product.brand,
      category: product.category,
      subCategory: product.subCategory,
      price: product.price,
      oldPrice: product.oldPrice,
    })
  }

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (outOfStock) return
    addItem(product, 1)
  }

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation()
    const wasIn = inWishlist
    toggleWishlist(product)
    toast.success(wasIn ? "از علاقه‌مندی‌ها حذف شد" : "به علاقه‌مندی‌ها اضافه شد")
  }

  const handleCompare = (e: React.MouseEvent) => {
    e.stopPropagation()
    const ok = toggleCompare(product)
    if (!ok) {
      toast.error("حداکثر ۴ محصول قابل مقایسه است")
      return
    }
    toast.success(
      inCompare ? "از لیست مقایسه حذف شد" : "به لیست مقایسه اضافه شد",
    )
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      onClick={openDetail}
      className={cn(
        "group relative grid cursor-pointer overflow-hidden rounded-2xl border bg-card shadow-sm transition-all",
        "grid-cols-1 grid-rows-[auto_auto_1fr] sm:grid-cols-[12rem_1fr_12rem] sm:grid-rows-1",
        "hover:border-primary/40 hover:shadow-lg hover:ring-2 hover:ring-primary/20",
      )}
    >
      {/* Image with overlay actions (RIGHT in RTL) */}
      <div className="relative row-span-1 overflow-hidden sm:col-span-1">
        <ProductVisual
          category={product.category}
          brand={product.brand}
          name={product.name}
          subCategory={product.subCategory}
          image={product.image}
          size="md"
          className="aspect-video sm:absolute sm:inset-0 sm:h-full sm:w-full"
        />
        {/* Badges */}
        <div className="absolute right-2 top-2 z-10 flex flex-col items-end gap-1">
          {product.badge && (
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[10px] font-bold shadow-sm",
                product.badge === "پرفروش"
                  ? "bg-amber-500 text-white"
                  : product.badge === "جدید"
                    ? "bg-violet-600 text-white"
                    : product.badge === "تخفیف"
                      ? "bg-destructive text-white"
                      : "bg-muted text-muted-foreground",
              )}
            >
              {product.badge}
            </span>
          )}
          {discount > 0 && (
            <span className="rounded-full bg-destructive px-2 py-0.5 text-[10px] font-bold text-white shadow-sm">
              ٪{toPersianDigits(discount)} تخفیف
            </span>
           )}
         </div>
         {/* Out-of-stock overlay */}
        {outOfStock && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/60 backdrop-blur-[1px]">
            <span className="rounded-full bg-muted px-3 py-1 text-xs font-bold text-muted-foreground">
              ناموجود
            </span>
          </div>
        )}
      </div>

      {/* Info (MIDDLE) */}
      <div className="flex min-w-0 flex-col gap-1.5 p-3 sm:gap-2 sm:p-4">
        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <span className="font-semibold text-foreground/80">
            {product.brand}
          </span>
          <span className="text-muted-foreground/50">•</span>
          <span>{product.subCategory}</span>
        </div>

        <h3 className="line-clamp-2 text-sm font-semibold leading-snug transition-colors group-hover:text-primary sm:text-base">
          {product.name}
        </h3>

        {/* Wishlist + Compare */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleWishlist}
            aria-label="افزودن به علاقه‌مندی"
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all hover:bg-rose-50 hover:text-rose-700",
              inWishlist ? "border-rose-200 bg-rose-50 text-rose-700" : "border-border text-muted-foreground",
            )}
          >
            <Icon name="Heart" size={14} className={inWishlist ? "fill-destructive text-destructive" : ""} />
            {inWishlist ? "حذف" : "علاقه‌مندی"}
          </button>
          <button
            type="button"
            onClick={handleCompare}
            aria-label="افزودن به مقایسه"
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all hover:bg-violet-50 hover:text-violet-700",
              inCompare ? "border-violet-200 bg-violet-50 text-violet-700" : "border-border text-muted-foreground",
            )}
          >
            <Icon name="GitCompareArrows" size={14} />
            {inCompare ? "حذف" : "مقایسه"}
          </button>
        </div>

        <p className="line-clamp-2 text-xs text-muted-foreground sm:text-[13px]">
          {product.shortDesc}
        </p>

        {/* Rating */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-0.5">
            {Array.from({ length: stars.full }).map((_, i) => (
              <RatingIcon
                key={`f-${i}`}
                size={13}
                className={ratingIconColor}
              />
            ))}
            {stars.half && (
              <StarHalf size={13} className={ratingIconColor} />
            )}
            {Array.from({ length: stars.empty }).map((_, i) => (
              <RatingIcon
                key={`e-${i}`}
                size={13}
                className={ratingIconColorMuted}
              />
            ))}
          </div>
          <span className="text-xs font-medium text-foreground/80">
            {toPersianDigits(product.rating.toFixed(1))}
          </span>
          <span className="text-[11px] text-muted-foreground">
            ({toPersianDigits(product.reviewCount)} نظر)
          </span>
        </div>

        {/* Stock status */}
        <div className="mt-auto flex items-center gap-2 pt-1">
          {outOfStock ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted/80 px-2.5 py-0.5 text-[11px] font-medium text-foreground/80">
              ناموجود
            </span>
          ) : lowStock ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted/80 px-2.5 py-0.5 text-[11px] font-medium text-foreground/80">
              تنها {toPersianDigits(product.stock)} عدد در انبار
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted/80 px-2.5 py-0.5 text-[11px] font-medium text-foreground/80">
              موجود در انبار
            </span>
          )}
        </div>
      </div>

      {/* Price + Add-to-cart (LEFT in RTL) */}
      <div className="flex shrink-0 items-center gap-3 border-t border-border p-3 sm:col-span-1 sm:border-r sm:border-t-0 sm:flex-col sm:items-stretch sm:justify-center sm:gap-2 sm:p-4">
        <div className="flex-1 sm:text-left">
          <div className="flex flex-wrap items-end gap-2 sm:flex-col sm:items-start sm:gap-0.5">
            <span className="text-base font-bold text-violet-600 sm:text-lg">
              {formatPrice(product.price)}
            </span>
            {product.oldPrice && product.oldPrice > product.price && (
              <span className="text-xs text-muted-foreground line-through">
                {formatPrice(product.oldPrice)}
              </span>
            )}
          </div>
        </div>
        <Button
          type="button"
          onClick={handleAddToCart}
          disabled={outOfStock}
          variant="default"
          size="sm"
          className={cn(
            "gap-1.5 transition-all duration-300 sm:w-full",
            !outOfStock &&
              "bg-gradient-to-l from-violet-600 to-purple-600 text-white hover:from-violet-700 hover:to-purple-700 hover:shadow-md hover:shadow-violet-500/25 active:scale-[0.97]",
          )}
        >
          <ShoppingCart className="size-4" />
          {outOfStock ? "ناموجود" : "افزودن به سبد"}
        </Button>
      </div>
    </motion.div>
  )
}
