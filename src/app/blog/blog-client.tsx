"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { blogArticles } from "@/data/blog"
import { cn, toPersianDigits } from "@/lib/utils"
import { getBlogArticleImages } from "@/lib/blog-utils-client"
import { Icon } from "@/components/icon"
import { ChevronRight, ChevronLeft } from "lucide-react"

const PER_PAGE = 6

const BLOG_COVERS = [
  "/images/blog/post-1.svg",
  "/images/blog/post-2.svg",
  "/images/blog/post-3.svg",
  "/images/blog/post-4.svg",
  "/images/blog/post-5.svg",
  "/images/blog/post-6.svg",
  "/images/blog/default-cover.svg",
]

export function BlogClient() {
  const [activeCat, setActiveCat] = React.useState<string>("همه")
  const [page, setPage] = React.useState(1)

  const allCategories = React.useMemo(() => {
    const set = new Set<string>()
    blogArticles.forEach((a) => set.add(a.category))
    return ["همه", ...Array.from(set)]
  }, [])

  const filtered = React.useMemo(() => {
    if (activeCat === "همه") return blogArticles
    return blogArticles.filter((a) => a.category === activeCat)
  }, [activeCat])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  const current = Math.min(page, totalPages)
  const start = (current - 1) * PER_PAGE
  const visible = filtered.slice(start, start + PER_PAGE)

  const selectCat = (name: string) => {
    setActiveCat(name)
    setPage(1)
  }

  const goTo = (p: number) => {
    setPage(Math.min(Math.max(1, p), totalPages))
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const pageItems = React.useMemo<(number | "ellipsis")[]>(() => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1)
    const items: (number | "ellipsis")[] = [1]
    const left = Math.max(2, current - 1)
    const right = Math.min(totalPages - 1, current + 1)
    if (left > 2) items.push("ellipsis")
    for (let p = left; p <= right; p++) items.push(p)
    if (right < totalPages - 1) items.push("ellipsis")
    items.push(totalPages)
    return items
  }, [current, totalPages])

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-background to-muted/30 py-6 sm:py-10" dir="rtl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            <span className="bg-gradient-to-r from-primary to-violet-600 bg-clip-text text-transparent">
               وبلاگ ایران افق
            </span>
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            راهنماهای تخصصی، بررسی‌های detailed و نکات کاربردی در حوزه فناوری
          </p>
        </div>

        {/* Category filter pills */}
        <div className="mb-6 flex flex-wrap items-center justify-center gap-2">
          {allCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => selectCat(cat)}
              className={cn(
                "rounded-full border px-4 py-1.5 text-xs font-medium transition-colors",
                activeCat === cat
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-slate-200 bg-white text-slate-600 hover:border-primary/40 hover:text-primary",
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Articles grid — fixed card symmetry */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((article, idx) => {
            const images = getBlogArticleImages(article.slug, start + idx, article.images, BLOG_COVERS, [])
            return (
              <Link
                key={article.id}
                href={`/blog/${article.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-all hover:shadow-lg h-full"
              >
                {images[0] ? (
                  <div className="relative h-48 w-full shrink-0 overflow-hidden bg-muted">
                    <Image
                      src={images[0]}
                      alt={article.title}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  </div>
                ) : (
                  <div className="flex h-48 w-full items-center justify-center bg-muted shrink-0">
                    <Icon name="FileText" size={40} className="text-muted-foreground/40" />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-4">
                  <span className="mb-2 self-start rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">
                    {article.category}
                  </span>

                  <h3 className="mb-2 text-sm font-bold leading-snug group-hover:text-primary transition-colors line-clamp-2">
                    {article.title}
                  </h3>

                  <p className="mb-3 flex-1 text-xs text-muted-foreground leading-relaxed line-clamp-2">
                    {article.excerpt}
                  </p>

                  <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-2.5">
                    <span className="text-[11px] text-muted-foreground">
                      {article.author.includes("(ویرایش") ? article.author.split("(ویرایش")[0].trim() : article.author}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      {article.date}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-1">
                    {article.tags.slice(0, 3).map((tag) => (
                      <span key={tag} className="rounded-md bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            )
          })}
        </div>

        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
            <Icon name="FileText" size={48} className="mb-4 opacity-50" />
            <p className="text-sm">مقاله‌ای در حال حاضر موجود نیست</p>
          </div>
        )}

        {/* Numbered pagination */}
        {totalPages > 1 && (
          <nav className="mt-10 flex flex-wrap items-center justify-center gap-1.5" aria-label="صفحه‌بندی">
            <button
              type="button"
              onClick={() => goTo(current - 1)}
              disabled={current === 1}
              className="flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="صفحه قبلی"
            >
              <ChevronRight className="size-4" />
            </button>
            {pageItems.map((p, i) =>
              p === "ellipsis" ? (
                <span
                  key={`ellipsis-${i}`}
                  className="flex size-9 items-center justify-center text-sm text-muted-foreground"
                  aria-hidden="true"
                >
                  …
                </span>
              ) : (
                <button
                  key={p}
                  type="button"
                  onClick={() => goTo(p)}
                  className={cn(
                    "flex size-9 items-center justify-center rounded-lg text-sm font-semibold transition-colors",
                    p === current
                      ? "bg-primary text-primary-foreground"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-primary/40 hover:text-primary",
                  )}
                  aria-current={p === current ? "page" : undefined}
                >
                  {toPersianDigits(p)}
                </button>
              ),
            )}
            <button
              type="button"
              onClick={() => goTo(current + 1)}
              disabled={current === totalPages}
              className="flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="صفحه بعدی"
            >
              <ChevronLeft className="size-4" />
            </button>
          </nav>
        )}
      </div>
    </div>
  )
}
