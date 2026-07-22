"use client"

import * as React from "react"
import { motion } from "framer-motion"
import Image from "next/image"
import { Search, X, Star, Loader2, Clock } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Icon } from "@/components/icon"
import { ProductVisual } from "@/components/product-visual"
import { categories } from "@/data/site-data"
import { getProductById } from "@/data/products"
import { cn, formatPrice, toPersianDigits } from "@/lib/utils"
import { useUIStore } from "@/store/ui-store"
import type { CategoryId } from "@/lib/types"

interface SearchResult {
  id: string
  slug: string
  name: string
  nameEn: string
  brand: string
  category: CategoryId
  subCategory: string
  price: number
  oldPrice?: number
  rating: number
  reviewCount: number
  badge?: string
  shortDesc: string
  image?: string
}

type SearchCategory = "all" | CategoryId
type SearchSort = "relevance" | "bestseller" | "cheapest" | "priciest" | "rating"

const categoryPills: { id: SearchCategory; label: string }[] = [
  { id: "all", label: "همه" },
  { id: "projector", label: "پروژکتور" },
  { id: "security", label: "دوربین" },
  { id: "solar", label: "خورشیدی" },
  { id: "pc", label: "کامپیوتر" },
]

const sortOptions: { value: SearchSort; label: string }[] = [
  { value: "relevance", label: "مرتبط‌ترین" },
  { value: "bestseller", label: "پرفروش‌ترین" },
  { value: "cheapest", label: "ارزان‌ترین" },
  { value: "priciest", label: "گران‌ترین" },
  { value: "rating", label: "بیشترین امتیاز" },
]

const popularSearches = [
  "پروژکتور 4K",
  "دوربین داهوا",
  "پنل خورشیدی",
  "مانیتور",
  "اینورتر",
  "کیت خورشیدی",
]

const RECENT_KEY = "io-recent-searches"
const MAX_RECENT = 5

function loadRecentSearches(): string[] {
  try {
    const raw = window.localStorage.getItem(RECENT_KEY)
    if (!raw) return []
    const arr = JSON.parse(raw)
    if (!Array.isArray(arr)) return []
    return arr.filter((x) => typeof x === "string").slice(0, MAX_RECENT)
  } catch {
    return []
  }
}

function saveRecentSearches(items: string[]) {
  try {
    window.localStorage.setItem(
      RECENT_KEY,
      JSON.stringify(items.slice(0, MAX_RECENT)),
    )
  } catch {
    /* ignore */
  }
}

/** Highlight every occurrence of `query` inside `text` with <mark>. */
function HighlightMatch({
  text,
  query,
}: {
  text: string
  query: string
}) {
  const q = query.trim()
  if (!q) return <>{text}</>
  // Escape regex special chars
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  const parts = text.split(new RegExp(`(${escaped})`, "gi"))
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === q.toLowerCase() ? (
          <mark
            key={i}
            className="rounded bg-primary/20 px-0.5 text-primary-foreground"
          >
            {part}
          </mark>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        ),
      )}
    </>
  )
}

export function SearchModal() {
  const open = useUIStore((s) => s.searchOpen)
  const setOpen = useUIStore((s) => s.setSearchOpen)
  const setDetail = useUIStore((s) => s.setDetail)
  const setActiveCategory = useUIStore((s) => s.setActiveCategory)

  const [query, setQuery] = React.useState("")
  const [activeCategory, setActiveCategoryState] =
    React.useState<SearchCategory>("all")
  const [sort, setSort] = React.useState<SearchSort>("relevance")
  const [results, setResults] = React.useState<SearchResult[]>([])
  const [loading, setLoading] = React.useState(false)
  const [activeIndex, setActiveIndex] = React.useState(-1)
  const [recent, setRecent] = React.useState<string[]>([])
  const [previewIdx, setPreviewIdx] = React.useState(0)

  const inputRef = React.useRef<HTMLInputElement | null>(null)
  const debounceTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const abortRef = React.useRef<AbortController | null>(null)
  const resultsRef = React.useRef<HTMLUListElement | null>(null)
  const previewTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  // Auto-advance mini preview slider when results change
  React.useEffect(() => {
    if (results.length <= 1) {
      const id = setTimeout(() => setPreviewIdx(0), 0)
      return () => clearTimeout(id)
    }
    const id = setTimeout(() => setPreviewIdx(0), 0)
    if (previewTimer.current) clearInterval(previewTimer.current)
    previewTimer.current = setInterval(() => {
      setPreviewIdx((i) => (i + 1) % results.length)
    }, 2200)
    return () => {
      clearTimeout(id)
      if (previewTimer.current) clearInterval(previewTimer.current)
    }
  }, [results])

  // Reset on open; load recent searches from localStorage
  React.useEffect(() => {
    if (open) {
      const id = setTimeout(() => {
        setQuery("")
        setResults([])
        setActiveIndex(-1)
        setLoading(false)
        setActiveCategoryState("all")
        setSort("relevance")
        setRecent(loadRecentSearches())
      }, 0)
      setTimeout(() => inputRef.current?.focus(), 80)
      return () => clearTimeout(id)
    }
  }, [open])

  // Debounced search — re-runs when query, category, or sort changes
  React.useEffect(() => {
    if (!open) return
    if (debounceTimer.current) clearTimeout(debounceTimer.current)
    if (!query.trim()) {
      const id = setTimeout(() => {
        setResults([])
        setLoading(false)
      }, 0)
      if (abortRef.current) abortRef.current.abort()
      return () => clearTimeout(id)
    }
    const loadId = setTimeout(() => setLoading(true), 0)
    debounceTimer.current = setTimeout(async () => {
      if (abortRef.current) abortRef.current.abort()
      const controller = new AbortController()
      abortRef.current = controller
      try {
        const params = new URLSearchParams({
          q: query.trim(),
          limit: "12",
          sort,
        })
        if (activeCategory !== "all") params.set("category", activeCategory)
        const res = await fetch(`/api/search?${params.toString()}`, {
          signal: controller.signal,
        })
        if (!res.ok) throw new Error("search failed")
        const data = (await res.json()) as { results: SearchResult[] }
        setResults(data.results ?? [])
        setActiveIndex(-1)
      } catch {
        // ignore abort; surface error only when not aborted
      } finally {
        setLoading(false)
      }
    }, 150)
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current)
      clearTimeout(loadId)
    }
  }, [query, open, activeCategory, sort])

  // Reset active index when results change
  React.useEffect(() => {
    const id = setTimeout(() => setActiveIndex((i) => (i >= results.length ? -1 : i)), 0)
    return () => clearTimeout(id)
  }, [results.length])

  // Ensure the active item is scrolled into view during keyboard navigation
  React.useEffect(() => {
    if (activeIndex < 0 || !resultsRef.current) return
    const el = resultsRef.current.querySelector<HTMLElement>(
      `[data-idx="${activeIndex}"]`,
    )
    el?.scrollIntoView({ block: "nearest" })
  }, [activeIndex])

  const pushRecent = (term: string) => {
    const t = term.trim()
    if (!t) return
    setRecent((prev) => {
      const next = [t, ...prev.filter((x) => x !== t)].slice(0, MAX_RECENT)
      saveRecentSearches(next)
      return next
    })
  }

  const handleSelect = (item: SearchResult) => {
    pushRecent(query)
    const product = getProductById(item.id)
    if (!product) return
    setOpen(false)
    setTimeout(() => setDetail(product), 200)
  }

  const handleQuickSearch = (term: string) => {
    setQuery(term)
    setTimeout(() => inputRef.current?.focus(), 50)
  }

  const handleCategoryClick = (cat: CategoryId) => {
    setOpen(false)
    setActiveCategory(cat)
    setTimeout(() => {
      if (typeof window !== "undefined") {
        document
          .getElementById("products")
          ?.scrollIntoView({ behavior: "smooth" })
      }
    }, 200)
  }

  const removeRecent = (term: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setRecent((prev) => {
      const next = prev.filter((x) => x !== term)
      saveRecentSearches(next)
      return next
    })
  }

  const clearRecent = () => {
    setRecent([])
    saveRecentSearches([])
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setActiveIndex((i) => Math.min(i + 1, results.length - 1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setActiveIndex((i) => Math.max(i - 1, 0))
    } else if (e.key === "Enter") {
      e.preventDefault()
      if (results[activeIndex]) handleSelect(results[activeIndex])
      else if (results[0]) handleSelect(results[0])
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        showCloseButton={false}
        className="top-[5%] w-[calc(100%-2rem)] max-w-xl translate-y-0 gap-0 overflow-hidden p-0 sm:w-full sm:max-w-xl"
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false)
        }}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>جستجوی محصول</DialogTitle>
          <DialogDescription>
            محصول مورد نظر خود را جستجو کنید.
          </DialogDescription>
        </DialogHeader>

        {/* Search input row */}
        <div className="relative flex items-center gap-2 border-b border-border p-2">
          {/* Mini product image preview */}
          <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-md">
            {results.length > 0 && results[previewIdx]?.image ? (
              <Image
                key={previewIdx}
                src={results[previewIdx].image}
                alt={results[previewIdx].name}
                fill
                className="object-cover"
                sizes="36px"
                onError={(e) => {
                  const t = e.currentTarget
                  t.style.display = "none"
                }}
              />
            ) : results.length > 0 ? (
              <div
                className="flex h-full w-full items-center justify-center bg-gradient-to-br from-violet-100 to-purple-100 dark:from-violet-900/40 dark:to-purple-900/40"
                style={{ animation: "fadeIn 0.2s ease-out" }}
              >
                <Icon name="Package" size={14} className="text-violet-500 dark:text-violet-400" />
              </div>
            ) : null}
          </div>
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <Input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="جستجوی محصول…"
            className="h-9 border-0 bg-transparent px-0 text-sm shadow-none focus-visible:ring-0"
            aria-label="جستجوی محصول"
          />
          {loading && (
            <Loader2 className="size-4 shrink-0 animate-spin text-primary" />
          )}
          <button
            type="button"
            aria-label="بستن"
            onClick={() => setOpen(false)}
            className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Suggestion marquee */}
        {!query.trim() && (
          <div className="border-b border-border bg-muted/10 space-y-1.5 px-2 py-2">
            {/* Trending / popular */}
            {popularSearches.length > 0 && (
              <div className="relative flex items-center gap-2 overflow-hidden">
                <span className="ms-2 flex shrink-0 items-center text-[10px] font-semibold text-muted-foreground">
                  پیشنهادی
                </span>
                <div className="flex-1 overflow-hidden">
                  <div className="flex w-max gap-2 animate-marquee-slow">
                     {[...popularSearches, ...popularSearches].map((term, i) => (
                      <button
                        key={`pop-${term}-${i}`}
                        type="button"
                        onClick={() => handleQuickSearch(term)}
                        className="shrink-0 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground transition-all hover:border-primary hover:text-primary"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Recent searches */}
            {recent.length > 0 && (
              <div className="relative flex items-center gap-2 overflow-hidden">
                <span className="ms-2 flex shrink-0 items-center gap-1 text-[10px] font-semibold text-muted-foreground">
                  <Clock className="size-3 text-primary" />
                  اخیر
                </span>
                <div className="flex-1 overflow-hidden">
                  <div className="flex w-max gap-2 animate-marquee">
                     {[...recent, ...recent].map((term, i) => (
                      <button
                        key={`rec-${term}-${i}`}
                        type="button"
                        onClick={() => handleQuickSearch(term)}
                        className="shrink-0 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground transition-all hover:border-primary hover:text-primary"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Category filter pills — shown only when there is a query */}
        {query.trim() && (
        <div className="flex items-center gap-1.5 border-b border-border bg-muted/30 px-2 py-1.5">
          {categoryPills.map((pill) => {
            const active = activeCategory === pill.id
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setActiveCategoryState(pill.id)}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-medium transition-all",
                  active
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {pill.label}
              </button>
            )
          })}

          {/* Sort select */}
          <div className="ms-auto flex items-center gap-1.5">
            <span className="hidden text-[11px] text-muted-foreground sm:inline">
              مرتب‌سازی:
            </span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SearchSort)}
              aria-label="مرتب‌سازی نتایج"
              className="h-7 rounded-md border border-border bg-card px-2 text-[11px] font-medium text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              {sortOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        )}

        {/* Content area */}
        <div className="max-h-[58vh] overflow-y-auto p-2">
          {/* Empty state: categories */}
          {!query.trim() && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-2.5 py-2"
            >
              <p className="text-[11px] font-semibold text-muted-foreground px-1">
                دسته‌بندی‌ها
              </p>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategoryClick(cat.id)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-medium text-foreground transition-all hover:border-primary hover:text-primary"
                  >
                    <span
                      className={cn(
                        "grid size-4 place-items-center rounded-full text-white",
                        cat.color,
                      )}
                    >
                      <Icon name={cat.icon} size={10} />
                    </span>
                    {cat.name}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Loading skeletons */}
          {loading && (
            <div className="space-y-2 py-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 rounded-xl p-2"
                >
                  <Skeleton className="size-14 rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3 w-2/3" />
                    <Skeleton className="h-3 w-1/3" />
                  </div>
                  <Skeleton className="h-3 w-24" />
                </div>
              ))}
            </div>
          )}

          {/* Results */}
          {!loading && query.trim() && results.length > 0 && (
              <ul ref={resultsRef} className="space-y-1">
                {results.map((item, i) => (
                <li key={item.id} data-idx={i}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(i)}
                    onClick={() => handleSelect(item)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl p-2 text-right transition-colors focus:outline-none",
                      activeIndex === i
                        ? "bg-primary/5 ring-1 ring-primary/20"
                        : "hover:bg-muted/60",
                    )}
                  >
                     <div className="w-12 shrink-0 overflow-hidden rounded-lg shadow-sm ring-1 ring-black/5">
                        <ProductVisual
                           category={item.category}
                           brand={item.brand}
                           name={item.name}
                           subCategory={item.subCategory}
                           image={item.image}
                           size="sm"
                           square
                           hidePills
                         />
                      </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">
                        <HighlightMatch text={item.name} query={query} />
                      </p>
                      <div className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground">
                        <span className="rounded bg-muted px-1.5 py-0.5 font-medium text-foreground">
                          <HighlightMatch text={item.brand} query={query} />
                        </span>
                        <span className="flex items-center gap-0.5 text-amber-500">
                          <Star className="size-3 fill-current" />
                          {toPersianDigits(item.rating.toFixed(1))}
                        </span>
                        <span className="text-muted-foreground">
                          ({toPersianDigits(item.reviewCount)} نظر)
                        </span>
                      </div>
                    </div>
                    <div className="shrink-0 text-left">
                      <p className="text-xs font-bold text-violet-600">
                        {formatPrice(item.price)}
                      </p>
                      {item.oldPrice && (
                        <p className="text-[10px] text-muted-foreground line-through">
                          {formatPrice(item.oldPrice)}
                        </p>
                      )}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {/* Empty state */}
          {!loading && query.trim() && results.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
              <div className="grid size-14 place-items-center rounded-full bg-muted text-muted-foreground">
                <Search className="size-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  نتیجه‌ای برای «{query}» یافت نشد
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  پیشنهاد می‌کنیم با کلمات کلیدی دیگر تلاش کنید.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {popularSearches.slice(0, 3).map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => handleQuickSearch(term)}
                    className="rounded-full border border-border bg-muted/40 px-3 py-1.5 text-xs font-medium text-foreground transition-all hover:border-primary/40 hover:text-primary"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <style>{`
          @keyframes marquee {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
          .animate-marquee { animation: marquee 20s linear infinite; }
          .animate-marquee-slow { animation: marquee 30s linear infinite; }
        `}</style>

        {/* Footer hint */}
        <div className="border-t border-border bg-muted/30 px-3 py-2 text-[10px] text-muted-foreground">
          <div className="flex items-center justify-end gap-2">
            {query.trim() ? (
              <span className="inline-flex items-center gap-1">
                <span className="font-medium text-foreground">
                  {toPersianDigits(results.length)}
                </span>
                نتیجه
              </span>
            ) : (
              <span>آماده جستجو</span>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
