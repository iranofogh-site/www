"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"
import { useUIStore } from "@/store/ui-store"
import type { CategoryId } from "@/lib/types"
import { ProductSection } from "@/components/product-section"

export function ProductsContent() {
  const setActiveCategory = useUIStore((s) => s.setActiveCategory)
  const searchParams = useSearchParams()
  const productsRef = React.useRef<HTMLDivElement>(null)
  const hasAppliedRef = React.useRef(false)

  React.useEffect(() => {
    if (hasAppliedRef.current) return
    hasAppliedRef.current = true

    const category = searchParams.get("category")
    const freeShipping = searchParams.get("freeShipping")
    const warranty = searchParams.get("warranty")
    const freeInstall = searchParams.get("freeInstall")
    const inStock = searchParams.get("inStock")
    const discounted = searchParams.get("discounted")

    const validCategories: CategoryId[] = ["projector", "security", "solar", "pc"]
    if (category && validCategories.includes(category as CategoryId)) {
      setActiveCategory(category as CategoryId)
    }

    const hasFilterParam =
      category || freeShipping || warranty || freeInstall || inStock || discounted

    if (hasFilterParam) {
      const timer = setTimeout(() => {
        productsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
      }, 300)
      return () => clearTimeout(timer)
    }
  }, [searchParams, setActiveCategory])

  return (
    <section className="py-6 sm:py-8" ref={productsRef}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <h1 className="text-3xl font-extrabold text-foreground sm:text-4xl">
          محصولات
        </h1>
      </div>
      <ProductSection />
    </section>
  )
}
