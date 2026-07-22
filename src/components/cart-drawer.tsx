"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ShoppingCart, Trash2, Plus, Minus, X, ArrowLeft, Truck, Tag, Check, Percent, Heart, Bookmark } from "lucide-react"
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
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { ProductVisual } from "@/components/product-visual"
import { useCartStore } from "@/store/cart-store"
import { useWishlistStore } from "@/store/wishlist-store"
import { useUIStore } from "@/store/ui-store"
import { formatPrice, toPersianDigits, cn } from "@/lib/utils"
import { getProductById } from "@/data/products"
import type { CategoryId } from "@/lib/types"

const FREE_SHIPPING_THRESHOLD = 5_000_000
const SHIPPING_COST_FLAT = 150_000
const MAX_QTY = 10

/** Valid discount codes mapped to their percentage off. */
const DISCOUNT_CODES: Record<string, number> = {
  IRAN10: 10,
  OFOGH15: 15,
  WELCOME: 5,
}

interface AppliedDiscount {
  code: string
  percent: number
  amount: number
}

export function CartDrawer() {
  const open = useUIStore((s) => s.cartOpen)
  const setOpen = useUIStore((s) => s.setCartOpen)
  const items = useCartStore((s) => s.items)
  const removeItem = useCartStore((s) => s.removeItem)
  const updateQty = useCartStore((s) => s.updateQty)
  const totalItems = useCartStore((s) =>
    s.items.reduce((sum, i) => sum + i.qty, 0),
  )
  const totalPrice = useCartStore((s) =>
    s.items.reduce((sum, i) => sum + i.price * i.qty, 0),
  )
  const totalSavings = useCartStore((s) =>
    s.items.reduce(
      (sum, i) => sum + (i.oldPrice ? (i.oldPrice - i.price) * i.qty : 0),
      0,
    ),
  )

  const setCheckoutOpen = useUIStore((s) => s.setCheckoutOpen)
  const toggleWishlist = useWishlistStore((s) => s.toggleItem)
  const wishlistHas = useWishlistStore((s) => s.has)

  // Tracks which cart item is currently shaking (used when the user tries to
  // exceed MAX_QTY). The shake plays once, then is cleared.
  const [shakingId, _setShakingId] = React.useState<string | null>(null)
  const shakeTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  React.useEffect(() => {
    return () => {
      if (shakeTimer.current) clearTimeout(shakeTimer.current)
    }
  }, [])

  // ---- Discount code state (local — resets when cart is cleared) ----
  const [discountInput, setDiscountInput] = React.useState("")
  const [appliedDiscount, setAppliedDiscount] = React.useState<AppliedDiscount | null>(null)

  // Auto-remove discount if cart becomes empty
  React.useEffect(() => {
    if (items.length === 0) {
      const id = setTimeout(() => {
        setAppliedDiscount(null)
        setDiscountInput("")
      }, 0)
      return () => clearTimeout(id)
    }
  }, [items.length])

  // Recompute discount amount whenever the cart total changes
  React.useEffect(() => {
    if (!appliedDiscount) return
    const amount = Math.round((totalPrice * appliedDiscount.percent) / 100)
    if (amount !== appliedDiscount.amount) {
      const id = setTimeout(() => setAppliedDiscount({ ...appliedDiscount, amount }), 0)
      return () => clearTimeout(id)
    }
  }, [totalPrice, appliedDiscount])

  const discountAmount = appliedDiscount?.amount ?? 0
  const subtotalAfterDiscount = totalPrice - discountAmount
  const reachedFreeShipping = subtotalAfterDiscount >= FREE_SHIPPING_THRESHOLD
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotalAfterDiscount)
  const progress = Math.min(100, (subtotalAfterDiscount / FREE_SHIPPING_THRESHOLD) * 100)
  const shippingCost = reachedFreeShipping ? 0 : SHIPPING_COST_FLAT
  const grandTotal = subtotalAfterDiscount + shippingCost

  const handleApplyDiscount = () => {
    const code = discountInput.trim().toUpperCase()
    if (!code) {
      toast.error("لطفاً کد تخفیف را وارد کنید")
      return
    }
    const percent = DISCOUNT_CODES[code]
    if (!percent) {
      toast.error("کد تخفیف نامعتبر است", {
        description: "کدهای فعال: IRAN10, OFOGH15, WELCOME",
      })
      return
    }
    if (appliedDiscount && appliedDiscount.code === code) {
      toast.info("این کد تخفیف قبلاً اعمال شده است")
      return
    }
    const amount = Math.round((totalPrice * percent) / 100)
    setAppliedDiscount({ code, percent, amount })
    setDiscountInput("")
    toast.success(`کد تخفیف ${code} اعمال شد — ${toPersianDigits(percent)}٪`, {
      description: `تخفیف: ${formatPrice(amount)}`,
    })
  }

  const handleRemoveDiscount = () => {
    if (!appliedDiscount) return
    const code = appliedDiscount.code
    setAppliedDiscount(null)
    toast.info(`کد تخفیف ${code} حذف شد`)
  }

  const handleCheckout = () => {
    setOpen(false)
    setTimeout(() => setCheckoutOpen(true), 200)
  }

  // Increment cart item quantity with a soft cap at MAX_QTY (10).
  const handleIncrement = (productId: string, currentQty: number) => {
    if (currentQty >= MAX_QTY) {
      toast.warning(`حداکثر تعداد ${toPersianDigits(MAX_QTY)} عدد است`)
      return
    }
    updateQty(productId, currentQty + 1)
  }

  // Toggle wishlist state for a cart item
  const handleToggleWishlist = (item: typeof items[number]) => {
    const product = getProductById(item.productId)
    if (!product) return
    const wasIn = wishlistHas(product.id)
    toggleWishlist(product)
    toast.success(wasIn ? "از علاقه‌مندی‌ها حذف شد" : "به علاقه‌مندی‌ها اضافه شد")
  }

  // Move to save for later (mock)
  const handleSaveForLater = (item: typeof items[number]) => {
    toast.success(`«${item.name}» برای بعد ذخیره شد`)
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent
        side="left"
        className="flex w-full flex-col gap-0 p-0 [&>button:last-child]:hidden sm:max-w-md"
      >
        {/* Header */}
        <SheetHeader className="flex flex-row items-center justify-between gap-2 border-b border-slate-100 bg-gradient-to-l from-violet-50 to-purple-50/40 px-4 py-3.5">
          <SheetTitle className="flex items-center gap-2 text-base font-bold text-slate-900">
            <span className="grid size-9 place-items-center rounded-xl bg-primary/10 text-primary">
              <ShoppingCart className="size-5" />
            </span>
            سبد خرید
            {totalItems > 0 && (
              <Badge className="bg-primary text-primary-foreground">
                {toPersianDigits(totalItems)}
              </Badge>
            )}
          </SheetTitle>
          <SheetDescription className="sr-only">
            سبد خرید ایران افق | Iran Ofogh
          </SheetDescription>
          <button
            type="button"
            aria-label="بستن سبد خرید"
            onClick={() => setOpen(false)}
            className="grid size-8 shrink-0 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="size-4" />
          </button>
        </SheetHeader>

        {/* Body */}
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <div className="grid size-24 place-items-center rounded-full bg-slate-100 text-slate-300">
              <ShoppingCart className="size-12" />
            </div>
            <div>
              <p className="text-base font-bold text-slate-800">
                سبد خرید شما خالی است
              </p>
              <p className="mt-1 text-sm text-slate-500">
                محصولات دلخواه خود را به سبد اضافه کنید
              </p>
            </div>
            <Button type="button" onClick={() => setOpen(false)} className="gap-2">
              <ArrowLeft className="size-4" />
              شروع خرید
            </Button>
          </div>
        ) : (
          <>
            <ScrollArea className="max-h-[55vh] flex-1 overflow-y-auto">
              <div className="space-y-3 p-4">
                 <AnimatePresence initial={false}>
                   {items.map((item, idx) => (
                    <motion.div
                      key={item.productId}
                      layout
                      initial={{ opacity: 0, x: -20, height: 0 }}
                      animate={{ opacity: 1, x: 0, height: "auto" }}
                      exit={{ opacity: 0, x: -40 }}
                      transition={{
                        duration: 0.25,
                        ease: "easeOut",
                        delay: idx * 0.05,
                      }}
                      className={cn(
                        "flex gap-3 rounded-xl border border-slate-200 bg-white p-2.5 shadow-sm",
                        shakingId === item.productId && "io-shake",
                      )}
                    >
                      <div className="w-14 shrink-0 overflow-hidden rounded-lg">
                        <ProductVisual
                          category={item.category as CategoryId}
                          brand={item.brand}
                          name={item.name}
                          subCategory={item.subCategory}
                          image={item.image}
                          size="sm"
                          square
                          hidePills
                        />
                        </div>
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <p className="line-clamp-2 text-xs font-semibold leading-snug text-slate-800">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-slate-500">{item.brand}</p>
                        <p className="text-sm font-bold text-violet-600">
                          {formatPrice(item.price)}
                        </p>
                        <div className="mt-1 flex items-center justify-between gap-1">
                          <div className="flex items-center gap-1.5 rounded-xl border-2 border-primary/30 bg-primary/5 p-0.5">
                            <button
                              type="button"
                              aria-label="کاهش تعداد"
                              disabled={item.qty <= 1}
                              onClick={() =>
                                updateQty(item.productId, item.qty - 1)
                              }
                              className="grid size-8 place-items-center rounded-lg text-slate-600 transition-colors hover:bg-slate-200/70 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <Minus className="size-4" />
                            </button>
                            <span
                              className={cn(
                                "min-w-[2.2rem] text-center text-sm font-bold text-slate-800",
                                item.qty >= MAX_QTY && "text-amber-600",
                              )}
                              title={
                                item.qty >= MAX_QTY
                                  ? `حداکثر تعداد ${toPersianDigits(MAX_QTY)} عدد`
                                  : undefined
                              }
                            >
                              {toPersianDigits(item.qty)}
                            </span>
                            <button
                              type="button"
                              aria-label="افزایش تعداد"
                              onClick={() =>
                                handleIncrement(item.productId, item.qty)
                              }
                              className={cn(
                                "grid size-8 place-items-center rounded-lg text-slate-600 transition-colors hover:bg-primary/10 hover:text-primary",
                                item.qty >= MAX_QTY &&
                                  "text-amber-600 hover:bg-amber-50",
                              )}
                            >
                              <Plus className="size-4" />
                            </button>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-700">
                              {formatPrice(item.price * item.qty)}
                            </span>
                            <button
                              type="button"
                              aria-label="افزودن به علاقه‌مندی"
                              title="افزودن به علاقه‌مندی"
                              onClick={() => handleToggleWishlist(item)}
                              className={cn(
                                "grid size-7 place-items-center rounded-md transition-colors hover:bg-rose-50 hover:text-rose-500",
                                wishlistHas(item.productId)
                                  ? "text-rose-500"
                                  : "text-slate-300",
                              )}
                            >
                              <Heart
                                className={cn(
                                  "size-4",
                                  wishlistHas(item.productId) &&
                                    "fill-rose-500",
                                )}
                              />
                            </button>
                            <button
                              type="button"
                              aria-label="ذخیره برای بعد"
                              title="ذخیره برای بعد"
                              onClick={() => handleSaveForLater(item)}
                              className="grid size-7 place-items-center rounded-md text-slate-300 transition-colors hover:bg-amber-50 hover:text-amber-600"
                            >
                              <Bookmark className="size-4" />
                            </button>
                            <button
                              type="button"
                              aria-label="حذف از سبد"
                              onClick={() => removeItem(item.productId)}
                              className="grid size-7 place-items-center rounded-md text-slate-300 transition-colors hover:bg-rose-50 hover:text-rose-500"
                            >
                              <Trash2 className="size-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

              </div>
            </ScrollArea>

            {/* Footer */}
            <div className="border-t border-slate-100 bg-slate-50/60 p-4">
              {/* Discount code section */}
              {appliedDiscount ? (
                <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-violet-200 bg-violet-50 p-2.5">
                  <div className="flex items-center gap-2">
                    <span className="grid size-7 place-items-center rounded-md bg-violet-500 text-white">
                      <Check className="size-3.5" />
                    </span>
                    <div className="flex flex-col">
                      <span className="flex items-center gap-1.5 text-xs font-bold text-violet-700">
                        <Tag className="size-3" />
                        {appliedDiscount.code}
                        <Badge className="bg-violet-500 text-white">
                          {toPersianDigits(appliedDiscount.percent)}٪
                        </Badge>
                      </span>
                      <span className="text-[10px] text-violet-600">
                        تخفیف: {formatPrice(appliedDiscount.amount)}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveDiscount}
                    aria-label="حذف کد تخفیف"
                    className="grid size-6 place-items-center rounded-md text-violet-600 transition-colors hover:bg-violet-200 hover:text-violet-800"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              ) : (
                <div className="mb-3">
                  <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold text-slate-600">
                    <Percent className="size-3.5 text-amber-500" />
                    کد تخفیف دارید؟
                  </div>
                  <div className="flex gap-2">
                    <Input
                      value={discountInput}
                      onChange={(e) => setDiscountInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault()
                          handleApplyDiscount()
                        }
                      }}
                      placeholder="مثلاً IRAN10"
                      dir="ltr"
                      className="h-9 text-left font-mono text-xs uppercase"
                    />
                    <Button
                      type="button"
                      onClick={handleApplyDiscount}
                      size="sm"
                      className="h-9 shrink-0 gap-1 px-4"
                    >
                      <Tag className="size-3.5" />
                      اعمال
                    </Button>
                  </div>
                  <p className="mt-1 text-[10px] text-slate-400">
                    کدهای فعال:{" "}
                    <code className="rounded bg-slate-100 px-1 text-violet-600">IRAN10</code>{" "}
                    <code className="rounded bg-slate-100 px-1 text-violet-600">OFOGH15</code>{" "}
                    <code className="rounded bg-slate-100 px-1 text-violet-600">WELCOME</code>
                  </p>
                </div>
              )}

              {/* Free shipping progress */}
              {reachedFreeShipping ? (
                <div className="mb-3 flex items-center gap-2 rounded-lg bg-violet-50 p-2.5 text-[11px] font-medium text-violet-700">
                  <Truck className="size-4 shrink-0" />
                  ارسال رایگان برای این سفارش اعمال شد
                </div>
              ) : (
                <div className="mb-3 rounded-lg bg-amber-50 p-2.5 text-[11px] text-amber-800">
                  <p className="mb-1.5 flex items-center gap-1">
                    <Truck className="size-3.5 shrink-0" />
                    تا ارسال رایگان{" "}
                    <span className="font-bold">{formatPrice(remaining)}</span> دیگر
                  </p>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-amber-100">
                    <motion.div
                      className="h-full rounded-full bg-amber-500"
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.5, ease: "easeOut" }}
                    />
                  </div>
                </div>
              )}

              {/* Totals */}
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>جمع کل</span>
                  <span className="font-medium">{formatPrice(totalPrice)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-violet-600">
                    <span className="flex items-center gap-1">
                      <Percent className="size-3.5" />
                      تخفیف ({appliedDiscount?.code})
                    </span>
                    <span className="font-bold">− {formatPrice(discountAmount)}</span>
                  </div>
                )}
                {totalSavings > 0 && (
                  <div className="flex justify-between text-violet-600">
                    <span>سود شما از تخفیف محصولات</span>
                    <span className="font-medium">{formatPrice(totalSavings)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span className="flex items-center gap-1">
                    <Truck className="size-3.5" />
                    هزینه ارسال
                  </span>
                  <span className={cn("font-medium", shippingCost === 0 && "text-violet-600")}>
                    {shippingCost === 0 ? "رایگان" : formatPrice(shippingCost)}
                  </span>
                </div>
              </div>
              <Separator className="my-3" />
              <div className="mb-3 flex items-center justify-between text-base">
                <span className="font-bold text-slate-800">مبلغ نهایی</span>
                <span className="font-extrabold text-primary">
                  {formatPrice(grandTotal)}
                </span>
              </div>
              <Button
                type="button"
                onClick={handleCheckout}
                size="lg"
                className="w-full gap-2 bg-gradient-to-l from-violet-600 to-purple-600 text-white shadow-lg shadow-violet-500/30 hover:from-violet-700 hover:to-purple-700 hover:shadow-xl hover:shadow-violet-500/40"
              >
                تکمیل خرید
                <ShoppingCart className="size-4" />
              </Button>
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

