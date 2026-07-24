"use client"

import { notFound, useRouter, useParams } from "next/navigation"
import * as React from "react"
import { ShoppingCart, Minus, Plus } from "lucide-react"
import { useUIStore } from "@/store/ui-store"
import { useCartStore } from "@/store/cart-store"
import { formatPrice, toPersianDigits, splitProductName } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Icon } from "@/components/icon"
import { ProductVisual } from "@/components/product-visual"
import { ProductSchema } from "@/components/seo/structured-data"
import type { Product } from "@/lib/types"

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>()
  const setDetail = useUIStore((s) => s.setDetail)
  const [product, setProduct] = React.useState<Product | null>(null)
  const [related, setRelated] = React.useState<Product[]>([])
  const [loading, setLoading] = React.useState(true)

  const loadProduct = React.useCallback(() => {
    fetch(`/api/products?slug=${slug}`)
      .then((r) => r.json())
      .then((data) => {
        const found: Product | undefined = data.product ?? data.products?.[0]
        if (found) {
          setProduct(found)
          setDetail(found)
          const items: Product[] = data.products ?? []
          setRelated(items.filter((p) => p.slug !== slug).slice(0, 4))
        }
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [slug, setDetail])

  React.useEffect(() => {
    loadProduct()
    const handler = () => loadProduct()
    if (typeof window !== "undefined") {
      window.addEventListener("products-changed", handler as EventListener)
    }
    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("products-changed", handler as EventListener)
      }
    }
  }, [loadProduct])

  // SEO: set document meta tags for product pages
  React.useEffect(() => {
    if (!product) return
    const name = product.nameEn || product.name
    const desc = product.description?.replace(/<[^>]*>/g, "").slice(0, 160) || `${name} در فروشگاه ایران افق`
    document.title = `${name} | ایران افق | Iran Ofogh`
    const metaDesc = document.querySelector('meta[name="description"]')
    if (metaDesc) metaDesc.setAttribute("content", desc)
    const ogTitle = document.querySelector('meta[property="og:title"]')
    if (ogTitle) ogTitle.setAttribute("content", `${name} | ایران افق`)
    const ogDesc = document.querySelector('meta[property="og:description"]')
    if (ogDesc) ogDesc.setAttribute("content", desc)
    const ogUrl = document.querySelector('meta[property="og:url"]')
    if (ogUrl) ogUrl.setAttribute("content", `https://iranofogh.site/products/${slug}`)
    const twTitle = document.querySelector('meta[name="twitter:title"]')
    if (twTitle) twTitle.setAttribute("content", `${name} | ایران افق`)
    const twDesc = document.querySelector('meta[name="twitter:description"]')
    if (twDesc) twDesc.setAttribute("content", desc)
    if (product.image) {
      const ogImg = document.querySelector('meta[property="og:image"]')
      if (ogImg) ogImg.setAttribute("content", product.image)
      const twImg = document.querySelector('meta[name="twitter:image"]')
      if (twImg) twImg.setAttribute("content", product.image)
    }
  }, [product, slug])

  if (loading) {
    return <div className="flex-1 flex items-center justify-center"><div className="size-8 animate-spin rounded-full border-4 border-primary/20 border-t-primary" /></div>
  }

  if (!product) {
    notFound()
    return null
  }

  return (
    <div className="flex-1 px-4 py-8">
      <div className="mx-auto max-w-4xl">
        <ProductDetailPageContent product={product} relatedProducts={related} />
      </div>
    </div>
  )
}

function ProductDetailPageContent({ product, relatedProducts = [] }: { product: Product; relatedProducts?: Product[] }) {
  const router = useRouter()
  const addItem = useCartStore((s) => s.addItem)
  const setCheckoutOpen = useUIStore((s) => s.setCheckoutOpen)
  
  const [qty, setQty] = React.useState(1)
  const discount = product.oldPrice ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100) : 0
  const maxQty = Math.max(1, product.stock)
  const { title, rest } = splitProductName(product.name)

  const handleAddToCart = () => {
    addItem(product, qty)
  }
  
  const handleCheckout = () => {
    addItem(product, qty)
    setCheckoutOpen(true)
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6" dir="rtl">
      <ProductSchema product={product} />
      <div className="flex flex-col gap-3 md:order-2">
        <div className="relative">
          <ProductVisual
            category={product.category}
            brand={product.brand}
            name={product.name}
            subCategory={product.subCategory}
            image={product.image}
            size="xl"
            square
            hidePills
            className="rounded-2xl"
          />
          {(product.bestSeller || product.isNew) && (
            <div className="absolute right-3 top-3 z-10 flex flex-col items-end gap-1">
              {product.bestSeller && (
                <button
                  type="button"
                  className="rounded-full bg-amber-500 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm"
                >
                  پرفروش
                </button>
              )}
              {product.isNew && (
                <button
                  type="button"
                  className="rounded-full bg-sky-500 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm"
                >
                  جدید
                </button>
              )}
            </div>
          )}
        </div>
        {relatedProducts.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-medium text-muted-foreground">
              محصولات مرتبط:
            </p>
            <div className="grid grid-cols-4 gap-2">
              {relatedProducts.map((rp) => (
                <button
                  key={rp.id}
                  type="button"
                  onClick={() => router.push(`/products/${rp.slug}`)}
                  className="group/rel overflow-hidden rounded-lg ring-1 ring-border transition-all hover:ring-primary/50"
                  title={rp.name}
                >
                  <ProductVisual
                    category={rp.category}
                    brand={rp.brand}
                    name={rp.name}
                    subCategory={rp.subCategory}
                    image={rp.image}
                    size="sm"
                    showGlow={false}
                  />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-4 md:order-1">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="rounded-md bg-primary/10 px-2 py-0.5 font-semibold text-primary">
            {product.brand}
          </span>
          •
          <span>{product.subCategory}</span>
        </div>

        <h1 className="text-right text-xl font-bold leading-snug text-foreground sm:text-2xl">
          {title}
        </h1>
        {rest && (
          <p className="text-right text-sm leading-relaxed text-muted-foreground">
            {rest}
          </p>
        )}

        <div className="rounded-2xl border bg-muted/30 p-4">
          <div className="flex flex-wrap items-end gap-2">
            <span className="text-2xl font-bold text-violet-600">
              {formatPrice(product.price)}
            </span>
            {product.oldPrice && product.oldPrice > product.price && (
              <>
                <span className="text-sm text-muted-foreground line-through">
                  {formatPrice(product.oldPrice)}
                </span>
                <Badge variant="destructive" className="gap-1">
                  ٪{toPersianDigits(discount)} تخفیف
                </Badge>
              </>
            )}
          </div>

          <div className="mt-3 flex items-center gap-3">
            <span className="text-xs text-muted-foreground">تعداد:</span>
            <div className="flex items-center gap-1 rounded-lg border bg-background">
              <button
                type="button"
                onClick={() => setQty(Math.max(1, qty - 1))}
                disabled={qty <= 1}
                className="flex size-8 items-center justify-center text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
                aria-label="کاهش تعداد"
              >
                <Minus size={14} />
              </button>
              <span className="w-8 text-center text-sm font-medium">
                {toPersianDigits(qty)}
              </span>
              <button
                type="button"
                onClick={() => setQty(Math.min(maxQty, qty + 1))}
                disabled={qty >= maxQty}
                className="flex size-8 items-center justify-center text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
                aria-label="افزایش تعداد"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button type="button" onClick={handleAddToCart} size="lg" className="flex-1 gap-2">
              <ShoppingCart size={18} />
              افزودن به سبد
            </Button>
            <Button type="button" onClick={handleCheckout} variant="outline" size="lg">
              خرید فوری
            </Button>
          </div>
        </div>

        <Tabs defaultValue="specs" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="specs">مشخصات</TabsTrigger>
            <TabsTrigger value="features">ویژگی‌ها</TabsTrigger>
            <TabsTrigger value="desc">توضیحات</TabsTrigger>
          </TabsList>

          <TabsContent value="specs" className="mt-3 text-right leading-relaxed">
            <div className="overflow-hidden rounded-xl border">
              <table className="w-full text-sm">
                <tbody>
                  {product.specs?.map((s, i) => (
                    <tr key={i} className={i % 2 === 0 ? "bg-muted/30" : "bg-background"}>
                      <th className="w-1/3 px-3 py-2 text-right font-medium text-muted-foreground">{s.label}</th>
                      <td className="px-3 py-2 font-medium text-foreground">{s.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TabsContent>

          <TabsContent value="features" className="mt-3 text-right leading-relaxed">
            <ul className="flex flex-col gap-2">
                {product.features?.map((f, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-foreground/90">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                    <Icon name="Check" size={12} />
                  </span>
                  {f}
                </li>
              ))}
            </ul>
          </TabsContent>

          <TabsContent value="desc" className="mt-3 text-right leading-relaxed">
            <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
              <p>{product.shortDesc}</p>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}