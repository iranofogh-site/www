"use client"

import * as React from "react"
import { cn, toPersianDigits } from "@/lib/utils"

export const PER_PAGE = 6

export function useBlogPagination(totalItems: number, activeCat: string) {
  const [page, setPage] = React.useState(1)

  const filtered = React.useMemo(() => {
    return totalItems
  }, [totalItems])

  const totalPages = Math.max(1, Math.ceil(filtered / PER_PAGE))
  const current = Math.min(page, totalPages)
  const start = (current - 1) * PER_PAGE

  const selectCat = () => {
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

  return { page, setPage, totalPages, current, start, selectCat, goTo, pageItems, PER_PAGE }
}