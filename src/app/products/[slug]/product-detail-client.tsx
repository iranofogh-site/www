"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { ShoppingCart, Minus, Plus, Star, ChevronLeft, Check, X, Truck, ShieldCheck, RefreshCw, CreditCard, MessageSquare, HelpCircle, Clock, MapPin } from "lucide-react"
import { useUIStore } from "@/store/ui-store"
import { useCartStore } from "@/store/cart-store"
import { formatPrice, toPersianDigits, splitProductName } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ProductGallery } from "@/components/product-gallery"
import { ProductSchema, BreadcrumbListSchema } from "@/components/seo/structured-data"
import type { Product } from "@/lib/types"
import { cn } from "@/lib/utils"

/* ---------------------------------------------------------------------- */
/*  Helper: split pros (features) into positives / negatives               */
/* ---------------------------------------------------------------------- */
function splitProsCons(features: string[]): { pros: string[]; cons: string[] } {
  // Heuristic: treat features containing negative keywords as cons
  const negKwd = ["ندارد", "نیست", "عدم", "محدود", "ضعیف", "کم", "گرم", "نویز", "نداشتن", "بدون"]
  const pros: string[] = []
  const cons: string[] = []
  for (const f of features) {
    if (negKwd.some((k) => f.includes(k))) cons.push(f)
    else pros.push(f)
  }
  // If all went to one side, split roughly in half
  if (cons.length === 0 && pros.length > 2) {
    const mid = Math.floor(pros.length / 2)
    cons.push(...pros.splice(mid))
  }
  return { pros, cons }
}

/* ---------------------------------------------------------------------- */
/*  Section wrapper                                                        */
/* ---------------------------------------------------------------------- */
function Section({ children, className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("border-b border-neutral-200 px-4 py-3 last:border-b-0", className)} {...rest}>
      {children}
    </div>
  )
}

function SectionTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return <h2 className={cn("mb-2 text-sm font-bold text-foreground", className)}>{children}</h2>
}

/* ====================================================================== */
/*  Main component                                                         */
/* ====================================================================== */
export function ProductDetailClient({ product, relatedProducts = [] }: { product: Product; relatedProducts?: Product[] }) {
  const router = useRouter()
  const addItem = useCartStore((s) => s.addItem)
  const setCheckoutOpen = useUIStore((s) => s.setCheckoutOpen)
  const [qty, setQty] = React.useState(1)
  const [showAllSpecs, setShowAllSpecs] = React.useState(false)

  const discount = product.oldPrice ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100) : 0
  const maxQty = Math.max(1, product.stock)
  const { title, rest } = splitProductName(product.name)

  const handleAddToCart = () => { addItem(product, qty) }
  const handleCheckout = () => { addItem(product, qty); setCheckoutOpen(true) }

  const categoryLabel = product.category ? [product.category].flat().filter(Boolean).join("، ") : undefined

  const breadcrumbItems = [
    { name: "ایران افق", href: "/" },
    { name: "محصولات", href: "/products" },
    ...(categoryLabel ? [{ name: categoryLabel, href: "/products" }] : []),
    { name: product.name },
  ]

  // AI review summary
  const { pros, cons } = React.useMemo(() => splitProsCons(product.features ?? []), [product.features])
  const hasAiSummary = pros.length > 0 || cons.length > 0

  // first 3 specs for preview
  const previewSpecs = product.specs?.slice(0, 3) ?? []
  const restSpecs = product.specs?.slice(3) ?? []

  return (
    <div className="min-h-screen bg-neutral-100 pb-24" dir="rtl">
      <ProductSchema product={product} />
      <BreadcrumbListSchema items={breadcrumbItems} />

      {/* ============ GALLERY ============ */}
      <div className="bg-white">
        <ProductGallery product={product} />
      </div>

      {/* ============ CONTENT CARD ============ */}
      <div id="content" className="relative z-2 mx-auto mt-[-4px] max-w-3xl overflow-hidden rounded-t-2xl border-t border-neutral-200 bg-white pb-3 shadow-lg">

        {/* ---- Brand breadcrumb + actions ---- */}
        <Section className="flex items-center justify-between pt-5">
          <div className="flex min-w-0 items-center gap-1.5 text-sm text-neutral-500">
            <a href={`/search?brand=${product.brand}`} className="truncate underline-offset-4 hover:underline">{product.brand}</a>
            <ChevronLeft size={14} className="shrink-0" />
            <a href={`/products?category=${product.category}`} className="truncate underline-offset-4 hover:underline">{product.subCategory || product.category}</a>
          </div>
          <div className="flex shrink-0 gap-2">
            <button type="button" className="flex size-8 items-center justify-center rounded-full hover:bg-neutral-100" aria-label="اشتراک‌گذاری">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
            </button>
            <button type="button" className="flex size-8 items-center justify-center rounded-full hover:bg-neutral-100" aria-label="علاقه‌مندی">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
            </button>
          </div>
        </Section>

        {/* ---- Product title ---- */}
        <Section>
          <h1 className="text-base font-bold leading-7 text-neutral-800">{title}</h1>
          {rest && <p className="mt-1 text-sm leading-6 text-neutral-500">{rest}</p>}
        </Section>

        {/* ---- Rating ---- */}
        <Section className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1">
            <Star size={16} className="fill-amber-400 text-amber-400" />
            <span className="text-sm font-bold text-neutral-800">{toPersianDigits(product.rating.toFixed(1))}</span>
            <span className="text-xs text-neutral-400">({toPersianDigits(product.reviewCount)})</span>
          </div>

          {/* AI Summary badge */}
          {hasAiSummary && (
            <button
              type="button"
              className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-purple-50 to-blue-50 px-2.5 py-1 text-xs font-medium text-purple-700 ring-1 ring-purple-200"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2a10 10 0 1 0 10 10"/><path d="M12 2v10l4 4"/></svg>
              خلاصه نظرات
            </button>
          )}

          <button type="button" className="flex items-center gap-1 text-xs text-neutral-500 underline-offset-4 hover:underline">
            <MessageSquare size={14} />
            {toPersianDigits(product.reviewCount + Math.floor(product.reviewCount * 0.4))} دیدگاه
            <ChevronLeft size={14} />
          </button>
          <button type="button" className="flex items-center gap-1 text-xs text-neutral-500 underline-offset-4 hover:underline">
            <HelpCircle size={14} />
            {toPersianDigits(Math.floor(product.reviewCount * 0.5))} پرسش
            <ChevronLeft size={14} />
          </button>
        </Section>

        {/* ---- AI Summary - pros & cons ---- */}
        {hasAiSummary && (
          <Section className="bg-neutral-50/70">
            <SectionTitle>خلاصه دیدگاه‌ها</SectionTitle>
            <div className="text-xs leading-relaxed text-neutral-600">
              <p className="mb-3">
                کاربران از {pros.slice(0, 2).join(" و ")} این محصول رضایت دارند.
                {cons.length > 0 && ` برخی کاربران به ${cons.slice(0, 2).join(" و ")} اشاره کرده‌اند.`}
              </p>
            </div>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {pros.slice(0, 3).map((p, i) => (
                <span key={i} className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] text-emerald-700">
                  <Check size={12} className="text-emerald-500" />
                  {p}
                </span>
              ))}
            </div>
            {cons.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {cons.slice(0, 3).map((c, i) => (
                  <span key={i} className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2 py-1 text-[11px] text-red-700">
                    <X size={12} className="text-red-500" />
                    {c}
                  </span>
                ))}
              </div>
            )}
          </Section>
        )}

        {/* ---- Delivery ---- */}
        <Section>
          <div className="flex items-center gap-2 text-xs text-neutral-600">
            <Truck size={16} className="text-teal-500" />
            <span className="font-medium text-teal-700">تحویل {product.stock > 0 ? "۲۴" : "۴۸"} ساعته</span>
            <span className="text-neutral-300">|</span>
            <MapPin size={14} className="text-neutral-400" />
            <span>انتخاب آدرس</span>
          </div>
        </Section>

        {/* ---- Color / variant (placeholder if we had variants) ---- */}
        {/* ---- Specs preview ---- */}
        {previewSpecs.length > 0 && (
          <Section>
            <SectionTitle>مشخصات کالا</SectionTitle>
            <div className="space-y-2">
              {(showAllSpecs ? product.specs! : previewSpecs).map((s, i) => (
                <div key={i} className="flex text-xs">
                  <span className="w-2/5 text-neutral-500">{s.label}</span>
                  <span className="w-3/5 font-medium text-neutral-800">{s.value}</span>
                </div>
              ))}
            </div>
            {restSpecs.length > 0 && (
              <button
                type="button"
                onClick={() => setShowAllSpecs(!showAllSpecs)}
                className="mt-2 text-xs font-medium text-primary underline-offset-4 hover:underline"
              >
                {showAllSpecs ? "نمایش کمتر −" : `مشاهده همه (${restSpecs.length}+) ${toPersianDigits(product.specs!.length)}`}
              </button>
            )}
          </Section>
        )}

        {/* ---- Price + Insurance ---- */}
        <Section className="bg-neutral-50/50">
          {/* Insurance row */}
          <div className="mb-3 flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50/50 px-3 py-2">
            <div className="flex items-center gap-2 text-xs">
              <ShieldCheck size={16} className="text-amber-600" />
              <span className="text-amber-800">بیمه لوازم الکترونیک</span>
            </div>
            <span className="text-xs font-semibold text-amber-700">٪{toPersianDigits(50)} تخفیف</span>
          </div>

          {/* Price */}
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-2xl font-bold text-red-600">
              {formatPrice(product.price)}
            </span>
            {product.oldPrice && product.oldPrice > product.price && (
              <>
                <span className="text-sm text-neutral-400 line-through">
                  {formatPrice(product.oldPrice)}
                </span>
                <Badge variant="destructive" className="gap-1 text-[11px]">
                  ٪{toPersianDigits(discount)}
                </Badge>
              </>
            )}
          </div>
          <p className="mt-1 text-[11px] text-neutral-400">قیمت مصرف‌کننده</p>
        </Section>

        {/* ---- Seller ---- */}
        <Section>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                {product.brand.charAt(0)}
              </div>
              <div>
                <p className="text-sm font-medium text-neutral-800">ایران افق</p>
                <p className="text-[11px] text-neutral-400">رضایت از کالا: ٪{toPersianDigits(92)}</p>
              </div>
            </div>
            <Badge variant="secondary" className="text-[11px]">سایر فروشنده‌ها</Badge>
          </div>
        </Section>

        {/* ---- Return policy ---- */}
        <Section className="flex items-center gap-2 text-xs text-neutral-500">
          <RefreshCw size={14} className="text-emerald-500" />
          <span><strong className="text-neutral-700">۷ روز</strong> ضمانت بازگشت کالا</span>
        </Section>

        {/* ---- Shipping ---- */}
        <Section className="space-y-2 text-xs">
          <div className="flex items-center gap-2 text-neutral-500">
            <Clock size={14} />
            <span>توسط <strong className="text-neutral-700">ایران افق</strong> • وابسته به سبد و تامین از ۲ روز کاری دیگر</span>
          </div>
          <div className="flex items-center gap-2 text-neutral-500">
            <Truck size={14} />
            <span>ارسال رایگان برای سفارش‌های بالای {formatPrice(5000000)}</span>
          </div>
        </Section>

        {/* ---- Quantity + Add to cart ---- */}
        <Section className="space-y-3">
          <div className="flex items-center gap-3">
            <span className="text-xs text-neutral-500">تعداد:</span>
            <div className="flex items-center gap-1 rounded-lg border bg-background">
              <button
                type="button"
                onClick={() => setQty(Math.max(1, qty - 1))}
                disabled={qty <= 1}
                className="flex size-8 items-center justify-center text-neutral-500 transition-colors hover:text-neutral-800 disabled:opacity-40"
                aria-label="کاهش تعداد"
              >
                <Minus size={14} />
              </button>
              <span className="w-8 text-center text-sm font-medium">{toPersianDigits(qty)}</span>
              <button
                type="button"
                onClick={() => setQty(Math.min(maxQty, qty + 1))}
                disabled={qty >= maxQty}
                className="flex size-8 items-center justify-center text-neutral-500 transition-colors hover:text-neutral-800 disabled:opacity-40"
                aria-label="افزایش تعداد"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>

          <Button type="button" onClick={handleAddToCart} size="lg" className="w-full gap-2">
            <ShoppingCart size={18} />
            افزودن به سبد خرید
          </Button>
          <Button type="button" onClick={handleCheckout} variant="outline" size="lg" className="w-full">
            خرید اقساطی
          </Button>
        </Section>

        {/* ---- Payment options ---- */}
        <Section className="flex items-center gap-3 text-xs text-neutral-500">
          <CreditCard size={14} />
          <span>خرید اقساطی با اعتبار تا {formatPrice(50000000)}</span>
          <ChevronLeft size={14} className="mr-auto" />
        </Section>

        {/* ---- Features ---- */}
        {product.features && product.features.length > 0 && (
          <Section>
            <SectionTitle>ویژگی‌ها</SectionTitle>
            <div className="flex flex-wrap gap-2">
              {product.features.map((f, i) => (
                <span key={i} className="rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs text-neutral-700">
                  {f}
                </span>
              ))}
            </div>
          </Section>
        )}

        {/* ---- Description ---- */}
        {product.shortDesc && (
          <Section>
            <SectionTitle>معرفی کالا</SectionTitle>
            <p className="text-xs leading-6 text-neutral-600">{product.shortDesc}</p>
          </Section>
        )}

        {/* ---- Related products ---- */}
        {relatedProducts.length > 0 && (
          <Section>
            <SectionTitle>محصولات مرتبط</SectionTitle>
            <div className="flex gap-3 overflow-x-auto pb-1">
              {relatedProducts.map((rp) => (
                <button
                  key={rp.id}
                  type="button"
                  onClick={() => router.push(`/products/${rp.slug}`)}
                  className="shrink-0 overflow-hidden rounded-xl ring-1 ring-neutral-200 transition-all hover:ring-primary/50"
                >
                  <div className="relative aspect-square w-24 bg-neutral-100">
                    <span className="flex h-full items-center justify-center p-2 text-center text-[10px] font-medium text-neutral-600">
                      {rp.name.length > 30 ? rp.name.slice(0, 30) + '...' : rp.name}
                    </span>
                  </div>
                  <div className="px-2 py-1 text-[10px] font-medium text-neutral-800">
                    {formatPrice(rp.price)}
                  </div>
                </button>
              ))}
            </div>
          </Section>
        )}

        {/* ---- Sticky bottom bar (mobile) ---- */}
        <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-neutral-200 bg-white px-4 py-3 shadow-2xl md:hidden">
          <div className="flex items-center gap-3">
            <div className="flex flex-col">
              <span className="text-lg font-bold text-red-600">{formatPrice(product.price)}</span>
              {product.oldPrice && product.oldPrice > product.price && (
                <span className="text-xs text-neutral-400 line-through">{formatPrice(product.oldPrice)}</span>
              )}
            </div>
            <Button type="button" onClick={handleAddToCart} size="lg" className="flex-1 gap-2">
              <ShoppingCart size={18} />
              افزودن به سبد
            </Button>
          </div>
        </div>

        {/* ---- page padding for sticky bar ---- */}
        <div className="h-2 md:hidden" />
      </div>
    </div>
  )
}
