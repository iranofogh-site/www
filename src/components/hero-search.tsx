"use client"

/* eslint-disable @next/next/no-img-element */
import * as React from "react"
import { Search, X } from "lucide-react"
import { useUIStore } from "@/store/ui-store"

interface SearchResult {
  id: string
  slug?: string
  name: string
  nameEn?: string
  brand?: string
  category?: string
  subCategory?: string
  price?: number
  oldPrice?: number
  image?: string
  shortDesc?: string
}

export function HeroSearch() {
  const [query, setQuery] = React.useState("")
  const [results, setResults] = React.useState<SearchResult[]>([])
  const [loading, setLoading] = React.useState(false)
  const [showResults, setShowResults] = React.useState(false)
  const [focused, setFocused] = React.useState(false)
  const setActiveCategory = useUIStore((s) => s.setActiveCategory)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const debounceRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const abortRef = React.useRef<AbortController | null>(null)
  const wrapRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    const q = query.trim()
    if (!q) {
      const id = setTimeout(() => {
        setResults([])
        setLoading(false)
        setShowResults(false)
      }, 0)
      if (abortRef.current) abortRef.current.abort()
      return () => clearTimeout(id)
    }

    const id = setTimeout(() => setLoading(true), 0)
    debounceRef.current = setTimeout(async () => {
      if (abortRef.current) abortRef.current.abort()
      const controller = new AbortController()
      abortRef.current = controller
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(q)}&limit=8`,
          { signal: controller.signal },
        )
        if (!res.ok) throw new Error("search failed")
        const data = (await res.json()) as { results: SearchResult[] }
        setResults(data.results ?? [])
        setShowResults(true)
      } catch {
        // ignore abort errors
      } finally {
        setLoading(false)
      }
    }, 180)
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [query])

  React.useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setShowResults(false)
        setFocused(false)
      }
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const q = query.trim()
    if (!q) return
    window.sessionStorage.setItem("io-hero-search", q)
    setActiveCategory("all")
    setShowResults(false)
    const el = document.getElementById("products")
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" })
      setTimeout(() => {
        window.dispatchEvent(
          new CustomEvent("hero-search", { detail: { query: q } }),
        )
      }, 600)
    }
  }

  const handleSelect = (slug?: string) => {
    setShowResults(false)
    setQuery("")
    if (slug) window.location.assign(`/products/${slug}`)
  }

  const handleClear = () => {
    setQuery("")
    setResults([])
    setShowResults(false)
    inputRef.current?.focus()
  }

  return (
    <div ref={wrapRef} className="relative w-full">
      <form
        onSubmit={handleSubmit}
        onFocus={() => setFocused(true)}
        className="mx-auto flex w-full max-w-xl items-center rounded-2xl border border-white/50 bg-white/50 px-3 py-2 shadow-[0_20px_70px_rgba(0,0,0,0.35)] backdrop-blur-xl transition-all focus-within:border-white focus-within:bg-white/80"
      >
        <div className="flex w-full items-center gap-2">
          <Search size={18} className="ml-3 shrink-0 text-gray-500" />
          <input
            ref={inputRef as any}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="محصول مورد نظر خود را جستجو کنید ..."
            className="h-10 flex-1 border-0 bg-transparent p-0 text-base text-gray-800 placeholder:text-gray-500 focus-visible:ring-0 focus-visible:ring-offset-0"
          />
          {query && (
            <button
              type="button"
              onClick={handleClear}
              className="shrink-0 rounded-full p-1 text-gray-500 transition-colors hover:text-gray-800"
            >
              <X size={18} />
            </button>
          )}
          <button
            type="submit"
            className="shrink-0 rounded-full bg-[#0ea5e9] p-2.5 text-white shadow-md transition-colors hover:bg-[#0284c7]"
            aria-label="جستجو"
          >
            <Search size={20} />
          </button>
        </div>
      </form>

      {(showResults || focused) && results.length > 0 && (
        <div className="absolute left-1/2 top-full z-40 mt-3 w-full max-w-xl -translate-x-1/2 overflow-hidden rounded-2xl border border-white/60 bg-white shadow-[0_20px_70px_rgba(0,0,0,0.18)]">
          <ul className="max-h-80 divide-y divide-gray-100 overflow-y-auto">
            {results.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleSelect(item.slug)}
                  className="flex w-full items-center gap-3 px-4 py-3 text-right text-sm text-gray-800 transition-colors hover:bg-gray-50"
                >
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-10 w-10 flex-shrink-0 rounded-lg object-cover bg-gray-100"
                      loading="lazy"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{item.name}</p>
                    {item.price != null && (
                      <p className="text-xs text-gray-500">
                        {item.price.toLocaleString("fa-IR")} تومان
                      </p>
                    )}
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
