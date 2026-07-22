"use client"

import * as React from "react"
import { Minus, Plus, ShoppingCart, Star, StarHalf } from "lucide-react"
import { toast } from "sonner"

import type { Product } from "@/lib/types"
import {
  cn,
  toPersianDigits,
  formatPrice,
  discountPercent,
  renderStars,
} from "@/lib/utils"
import { getProductsByCategory } from "@/data/products"
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Icon } from "@/components/icon"
import { ProductVisual } from "@/components/product-visual"
import { useUIStore } from "@/store/ui-store"
import { useCartStore } from "@/store/cart-store"
import { useRecentlyViewedStore } from "@/store/recently-viewed-store"

export function ProductDetailModal() {
  const product = useUIStore((s) => s.detailProduct)
  const setDetail = useUIStore((s) => s.setDetail)
  const setChatOpen = useUIStore((s) => s.setChatOpen)
  const addItem = useCartStore((s) => s.addItem)
  const addRecentlyViewed = useRecentlyViewedStore((s) => s.add)

  const [qty, setQty] = React.useState(1)

  React.useEffect(() => {
    if (product) {
      const id = setTimeout(() => setQty(1), 0)
      addRecentlyViewed({
        productId: product.id,
        name: product.name,
        brand: product.brand,
        category: product.category,
        subCategory: product.subCategory,
        price: product.price,
        oldPrice: product.oldPrice,
      })
      return () => clearTimeout(id)
    }
  }, [product, addRecentlyViewed])

  const open = product !== null

  const handleClose = () => setDetail(null)

  const handleSwitchProduct = (p: Product) => {
    setDetail(p)
  }

  const handleAddToCart = () => {
    if (!product) return
    addItem(product, qty)
  }

  const handleConsult = () => {
    setDetail(null)
    setTimeout(() => setChatOpen(true), 80)
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent
        showCloseButton
        className="max-h-[92vh] w-full max-w-7xl gap-0 overflow-hidden p-0 shadow-xl"
      >
        {product && (
          <DetailContent
            product={product}
            qty={qty}
            setQty={setQty}
            onAddToCart={handleAddToCart}
            onConsult={handleConsult}
            onSwitchProduct={handleSwitchProduct}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function DetailContent({
  product,
  qty,
  setQty,
  onAddToCart,
  onConsult,
  onSwitchProduct,
}: {
  product: Product
  qty: number
  setQty: (n: number) => void
  onAddToCart: () => void
  onConsult: () => void
  onSwitchProduct: (p: Product) => void
}) {
  const discount = discountPercent(product.price, product.oldPrice)
  const stars = renderStars(product.rating)
  const outOfStock = product.stock <= 0
  const maxQty = Math.max(1, product.stock)

  const related = React.useMemo(
    () =>
      getProductsByCategory(product.category)
        .filter((p) => p.id !== product.id)
        .slice(0, 4),
    [product],
  )

  return (
    <div className="flex max-h-[92vh] flex-col">
      <ScrollArea className="max-h-[92vh] flex-1">
        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="flex flex-col gap-3 p-4 sm:p-5">
            <div className="relative overflow-hidden rounded-2xl">
              <ProductVisual
                category={product.category}
                brand={product.brand}
                name={product.name}
                subCategory={product.subCategory}
                image={product.image}
                size="xl"
                square
                className="rounded-2xl"
              />
              {discount > 0 && (
                <div className="absolute right-3 top-3 z-10 rounded-full bg-destructive px-3 py-1 text-xs font-bold text-white">
                  ٪{toPersianDigits(discount)} تخفیف
                </div>
              )}
            </div>

            {related.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-medium text-muted-foreground">
                  محصولات مرتبط:
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {related.map((rp) => (
                    <button
                      key={rp.id}
                      type="button"
                      onClick={() => onSwitchProduct(rp)}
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

          <div className="flex flex-col gap-4 p-4 sm:p-5">
            <DialogTitle className="sr-only">{product.name}</DialogTitle>
            <DialogDescription className="sr-only">
              {product.shortDesc}
            </DialogDescription>

            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="rounded-md bg-primary/10 px-2 py-0.5 font-semibold text-primary">
                {product.brand}
              </span>
              •
              <span>{product.subCategory}</span>
            </div>

            <h2 className="text-xl font-bold leading-snug text-foreground sm:text-2xl">
              {product.name}
            </h2>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5">
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: stars.full }).map((_, i) => (
                    <Star
                      key={`f-${i}`}
                      size={14}
                      className="fill-amber-400 text-amber-400"
                    />
                  ))}
                  {stars.half && (
                    <StarHalf size={14} className="fill-amber-400 text-amber-400" />
                  )}
                  {Array.from({ length: stars.empty }).map((_, i) => (
                    <Star
                      key={`e-${i}`}
                      size={14}
                      className="text-muted-foreground/30"
                    />
                  ))}
                </div>
                <span className="text-xs font-medium text-foreground/80">
                  {toPersianDigits(product.rating.toFixed(1))}
                </span>
                <span className="text-xs text-muted-foreground">
                  ({toPersianDigits(product.reviewCount)} نظر)
                </span>
              </div>
              <span className={cn("flex items-center gap-1 text-xs font-medium", outOfStock ? "text-destructive" : "text-violet-600")}>
                <span className={cn("inline-block size-1.5 rounded-full", outOfStock ? "bg-destructive" : "bg-violet-500")} />
                {outOfStock ? "ناموجود" : product.stock < 10 ? `تنها ${toPersianDigits(product.stock)} عدد در انبار` : "موجود در انبار"}
              </span>
            </div>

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

              {!outOfStock && (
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
              )}

               <div className="mt-3 flex flex-wrap items-center gap-2">
                 <Button type="button" onClick={onAddToCart} disabled={outOfStock} size="lg" className="flex-1 gap-2">
                   <ShoppingCart size={18} />
                   {outOfStock ? "ناموجود" : "افزودن به سبد"}
                 </Button>
               </div>
            </div>

            <Tabs defaultValue="specs" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="specs">مشخصات</TabsTrigger>
                <TabsTrigger value="features">ویژگی‌ها</TabsTrigger>
                <TabsTrigger value="desc">توضیحات</TabsTrigger>
              </TabsList>

              <TabsContent value="specs" className="mt-3">
                <div className="overflow-hidden rounded-xl border">
                  <table className="w-full text-sm">
                    <tbody>
                      {product.specs.map((s, i) => (
                        <tr key={i} className={i % 2 === 0 ? "bg-muted/30" : "bg-background"}>
                          <th className="w-1/3 px-3 py-2 text-right font-medium text-muted-foreground">{s.label}</th>
                          <td className="px-3 py-2 font-medium text-foreground">{s.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </TabsContent>

              <TabsContent value="features" className="mt-3">
                <ul className="flex flex-col gap-2">
                  {product.features.map((f, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-foreground/90">
                      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                        <Icon name="Check" size={12} />
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
              </TabsContent>

              <TabsContent value="desc" className="mt-3">
                <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
                  <p>{product.shortDesc}</p>
                </div>
              </TabsContent>
            </Tabs>

            <Separator />

            <div className="flex flex-wrap gap-1.5">
              {product.tags.map((t, i) => (
                <Badge key={i} variant="secondary" className="text-[11px]">
                  {t}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  )
}