"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { ProductCard } from "@/components/product-card"
import { ScrollProgress } from "@/components/scroll-progress"
import { SearchModal } from "@/components/search-modal"
import { ProductDetailModal } from "@/components/product-detail-modal"
import { OrderTrackingModal } from "@/components/order-tracking-modal"
import { WishlistDrawer } from "@/components/wishlist-drawer"
import { CompareDrawer } from "@/components/compare-drawer"
import { NotificationCenter } from "@/components/notification-center"
import { Skeleton } from "@/components/ui/skeleton"
import type { Product } from "@/lib/types"
import type { CategoryId } from "@/lib/types"

const VALID_IDS: CategoryId[] = ["projector", "security", "solar", "pc"]

interface CategoryPageClientProps {
  id: string
  cat: {
    id: string
    name: string
    description: string
    color: string
    image?: string
  } | null
}

export function CategoryPageClient({ id, cat }: CategoryPageClientProps) {
  const [products, setProducts] = React.useState<Product[]>([])
  const [loading, setLoading] = React.useState(true)

  const loadCategory = React.useCallback(() => {
    if (!id || !VALID_IDS.includes(id as CategoryId)) return
    setLoading(true)
    fetch(`/api/products?category=${id}`)
      .then((r) => r.json())
      .then((data) => {
        setProducts(data.products ?? [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [id])

  React.useEffect(() => {
    const id = setTimeout(() => loadCategory(), 0)
    const handler = () => loadCategory()
    if (typeof window !== "undefined") {
      window.addEventListener("products-changed", handler as EventListener)
    }
    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("products-changed", handler as EventListener)
      }
      clearTimeout(id)
    }
  }, [loadCategory])

  if (!cat) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="mb-4 text-lg text-muted-foreground">دسته‌بندی یافت نشد</p>
          <Link
            href="/"
            className="inline-flex items-center rounded-lg bg-white/10 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-white/20"
          >
            بازگشت به صفحه اصلی
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-background" dir="rtl">
      <ScrollProgress />
      <main className="flex-1">
        {/* Hero */}
        <section className="sticky top-0 z-30 mt-0 flex min-h-[200px] flex-col justify-end overflow-hidden bg-black px-4 pt-0 pb-28 sm:pt-0 sm:pb-36">
          {cat.image ? (
            <Image
              src={cat.image}
              alt={cat.name}
              fill
              priority
              sizes="100vw"
              className="absolute inset-0 -z-10 object-cover object-right opacity-100"
            />
          ) : null}
          <div className="absolute inset-0 -z-10 bg-black/25" />
          <div className="mx-auto flex h-[222px] w-[1200px] max-w-full flex-col justify-center text-right">
            <h1 className="text-3xl font-extrabold text-yellow-300 sm:text-4xl">{cat.name}</h1>
            <p className="mt-[10px] text-base text-white/80">{cat.description}</p>
          </div>
        </section>

        {/* Products */}
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          {loading ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-square w-full rounded-xl" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-lg text-muted-foreground">محصولی در این دسته‌بندی یافت نشد</p>
            </div>
          ) : (
            <>
              <p className="mb-6 text-sm text-muted-foreground">{products.length} محصول</p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {products.map((product, idx) => (
                  <ProductCard key={product.id} product={product} small priority={idx < 5} />
                ))}
              </div>
            </>
          )}
        </section>
      </main>

      <SearchModal />
      <ProductDetailModal />
      <OrderTrackingModal />
      <WishlistDrawer />
      <CompareDrawer />
      <NotificationCenter />
    </div>
  )
}
