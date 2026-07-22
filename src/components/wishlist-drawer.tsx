"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Heart, Trash2, X, ShoppingCart, ArrowLeft, Share2, Check, Sparkles } from "lucide-react"
import { toast } from "sonner"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ProductVisual } from "@/components/product-visual"
import { useWishlistStore } from "@/store/wishlist-store"
import { useCartStore } from "@/store/cart-store"
import { useUIStore } from "@/store/ui-store"
import { getProductById } from "@/data/products"
import { formatPrice, toPersianDigits } from "@/lib/utils"
import type { CategoryId } from "@/lib/types"

export function WishlistDrawer() {
  const open = useUIStore((s) => s.wishlistOpen)
  const setOpen = useUIStore((s) => s.setWishlistOpen)
  const items = useWishlistStore((s) => s.items)
  const removeItem = useWishlistStore((s) => s.removeItem)
  const clear = useWishlistStore((s) => s.clear)
  const addItem = useCartStore((s) => s.addItem)

  const handleAddToCart = (productId: string) => {
    const product = getProductById(productId)
    if (product) {
    addItem(product, 1)
    }
  }

  const handleAddAll = () => {
    let count = 0
    items.forEach((i) => {
      const p = getProductById(i.productId)
      if (p) {
        addItem(p, 1)
        count++
      }
    })
    if (count > 0) {
      toast.success("همه محصولات به سبد خرید اضافه شدند")
    } else {
      toast.info("محصولی برای افزودن وجود ندارد")
    }
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent
        side="left"
        className="flex w-full flex-col gap-0 p-0 [&>button:last-child]:hidden sm:max-w-md"
      >
        <SheetHeader className="flex flex-row items-center justify-between gap-2 border-b border-slate-100 bg-gradient-to-l from-rose-50 to-amber-50/40 px-4 py-3.5">
          <SheetTitle className="flex items-center gap-2 text-base font-bold text-slate-900">
            <span className="grid size-9 place-items-center rounded-xl bg-rose-500/10 text-rose-500">
              <Heart className="size-5" />
            </span>
            علاقه‌مندی‌ها
            {items.length > 0 && (
              <Badge className="bg-rose-500 text-white">
                {toPersianDigits(items.length)}
              </Badge>
            )}
          </SheetTitle>
          <SheetDescription className="sr-only">
            لیست علاقه‌مندی‌های ایران افق | Iran Ofogh
          </SheetDescription>
          {items.length > 0 && <ShareWishlistButton compact />}
          <button
            type="button"
            aria-label="بستن علاقه‌مندی‌ها"
            onClick={() => setOpen(false)}
            className="grid size-8 shrink-0 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="size-4" />
          </button>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            {/* Gradient illustration */}
            <div className="relative grid size-32 place-items-center">
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-rose-400/30 via-amber-400/30 to-primary/30 blur-2xl" />
              <div className="relative grid size-24 place-items-center rounded-full bg-gradient-to-br from-rose-100 via-amber-50 to-primary/10 ring-1 ring-rose-200/60">
                <Heart className="size-11 fill-rose-300/40 text-rose-400" />
              </div>
              <Sparkles className="absolute -right-1 -top-1 size-5 text-amber-400" />
              <Sparkles className="absolute -left-2 bottom-2 size-4 text-primary" />
            </div>
            <div>
              <p className="text-base font-bold text-slate-800">
                لیست علاقه‌مندی‌های شما خالی است
              </p>
              <p className="mt-1 text-sm text-slate-500">
                با کلیک روی قلب کنار هر محصول، آن را برای بعد ذخیره کنید
              </p>
            </div>
            <Button type="button" onClick={() => setOpen(false)} className="gap-2">
              <ArrowLeft className="size-4" />
              مشاهده محصولات
            </Button>
          </div>
        ) : (
          <>
            {/* Top share bar (full-width on items list) */}
            <div className="border-b border-slate-100 bg-slate-50/40 p-3">
              <ShareWishlistButton />
            </div>

            <ScrollArea className="max-h-[55vh] flex-1 overflow-y-auto">
              <div className="space-y-3 p-4">
                <AnimatePresence initial={false}>
                  {items.map((item) => (
                    <motion.div
                      key={item.productId}
                      layout
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, x: -40 }}
                      transition={{ duration: 0.25, ease: "easeOut" }}
                      className="flex gap-3 rounded-xl border border-slate-200 bg-white p-2.5 shadow-sm"
                    >
                      <div className="w-20 shrink-0 overflow-hidden rounded-lg">
                         <ProductVisual
                           category={item.category as CategoryId}
                           brand={item.brand}
                           name={item.name}
                           subCategory={item.subCategory}
                           size="sm"
                           square
                         />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <p className="line-clamp-2 text-xs font-semibold leading-snug text-slate-800">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-slate-500">{item.brand}</p>
                        <div className="mt-0.5 flex items-baseline gap-2">
                          <span className="text-sm font-bold text-violet-600">
                            {formatPrice(item.price)}
                          </span>
                          {item.oldPrice && item.oldPrice > item.price && (
                            <span className="text-[11px] text-slate-400 line-through">
                              {formatPrice(item.oldPrice)}
                            </span>
                          )}
                        </div>
                        <div className="mt-1 flex items-center justify-between">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => handleAddToCart(item.productId)}
                            className="h-8 gap-1.5 px-3 text-[11px]"
                          >
                            <ShoppingCart className="size-3.5" />
                            افزودن به سبد
                          </Button>
                          <button
                            type="button"
                            aria-label="حذف از علاقه‌مندی"
                            onClick={() => removeItem(item.productId)}
                            className="grid size-8 place-items-center rounded-md text-slate-300 transition-colors hover:bg-rose-50 hover:text-rose-500"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </ScrollArea>

            <div className="border-t border-slate-100 bg-slate-50/60 p-4">
              <div className="flex gap-2">
                <Button
                  type="button"
                  onClick={handleAddAll}
                  className="flex-1 gap-2"
                  size="lg"
                >
                  <ShoppingCart className="size-4" />
                  افزودن همه به سبد
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    clear()
                    toast.info("لیست علاقه‌مندی‌ها پاک شد")
                  }}
                  className="gap-2 text-rose-500 hover:bg-rose-50 hover:text-rose-600"
                  aria-label="پاک کردن لیست"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="mt-2 w-full text-center text-xs font-medium text-slate-500 transition-colors hover:text-primary"
              >
                ادامه خرید
              </button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

/** Share wishlist button — copies a shareable link (format: ?wishlist=shared) to clipboard */
function ShareWishlistButton({ compact = false }: { compact?: boolean }) {
  const items = useWishlistStore((s) => s.items)
  const [copied, setCopied] = React.useState(false)

  const handleShare = async () => {
    if (items.length === 0) {
      toast.info("لیست علاقه‌مندی‌های شما خالی است")
      return
    }
    // Fixed shareable URL format — the wishlist contents live in this user's
    // browser (persisted store). Anyone visiting the link will see their own
    // wishlist, but the link is a stable, shareable identifier.
    const shareUrl = `${window.location.origin}/?wishlist=shared`

    try {
      // Try the Web Share API first (mobile-friendly native sheet)
      if (navigator.share) {
        await navigator.share({
          title: "لیست علاقه‌مندی‌های من از ایران افق | Iran Ofogh",
          text: `محصولات مورد علاقه من از فروشگاه ایران افق | Iran Ofogh (${toPersianDigits(items.length)} محصول)`,
          url: shareUrl,
        })
        toast.success("لیست به اشتراک گذاشته شد")
        return
      }
    } catch {
      // user cancelled share — fall through to clipboard copy
    }

    // Fallback: copy to clipboard
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      toast.success("لینک لیست علاقه‌مندی‌ها در کلیپ‌بورد کپی شد", {
        description: shareUrl,
      })
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error("اشتراک‌گذاری ممکن نیست — لطفاً دوباره تلاش کنید")
    }
  }

  if (compact) {
    return (
      <button
        type="button"
        onClick={handleShare}
        aria-label="اشتراک‌گذاری لیست"
        className="grid size-8 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-primary/10 hover:text-primary"
      >
        {copied ? <Check className="size-4 text-violet-500" /> : <Share2 className="size-4" />}
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-primary/30 bg-primary/5 py-2.5 text-sm font-medium text-primary transition-all hover:border-primary hover:bg-primary/10"
    >
      {copied ? (
        <>
          <Check className="size-4 text-violet-500" />
          لینک کپی شد!
        </>
      ) : (
        <>
          <Share2 className="size-4" />
          اشتراک‌گذاری لیست
          <span className="mr-1 rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px]">
            {toPersianDigits(items.length)}
          </span>
        </>
      )}
    </button>
  )
}

