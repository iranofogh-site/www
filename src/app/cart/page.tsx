"use client"
import Link from "next/link"
import { ShoppingCart, ArrowLeft, Truck, Trash2, Plus, Minus, Tag } from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import { ProductVisual } from "@/components/product-visual"
import { useCartStore } from "@/store/cart-store"
import { useUIStore } from "@/store/ui-store"
import { formatPrice, toPersianDigits } from "@/lib/utils"
import type { CategoryId } from "@/lib/types"
import { toast } from "sonner"
import { useState, useEffect } from "react"

const SHIPPING_COST_FLAT = 150_000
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

export default function CartPage() {
  const items = useCartStore((s) => s.items)
  const removeItem = useCartStore((s) => s.removeItem)
  const updateQty = useCartStore((s) => s.updateQty)
  const setCheckoutOpen = useUIStore((s) => s.setCheckoutOpen)

  const [discountInput, setDiscountInput] = useState("")
  const [appliedDiscount, setAppliedDiscount] = useState<AppliedDiscount | null>(null)

  const totalItems = useCartStore((s) => s.items.reduce((sum, i) => sum + i.qty, 0))
  const totalPrice = useCartStore((s) => s.items.reduce((sum, i) => sum + i.price * i.qty, 0))
  const totalSavings = useCartStore((s) => s.items.reduce((sum, i) => sum + (i.oldPrice ? (i.oldPrice - i.price) * i.qty : 0), 0))

  useEffect(() => {
    if (items.length === 0 && appliedDiscount) {
      const id = setTimeout(() => {
        setAppliedDiscount(null)
        setDiscountInput("")
      }, 0)
      return () => clearTimeout(id)
    }
  }, [items.length, appliedDiscount])

  const discountAmount = appliedDiscount?.amount ?? 0
  const subtotalAfterDiscount = totalPrice - discountAmount
  const grandTotal = subtotalAfterDiscount + SHIPPING_COST_FLAT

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

  // handleRemoveDiscount removed — unused

  const handleCheckout = () => {
    setCheckoutOpen(true)
  }

  return (
    <div className="flex flex-col bg-background" dir="rtl">
      <header className="border-b bg-card">
        <div className="mx-auto max-w-6xl px-4 py-6">
          <h1 className="flex items-center gap-3 text-2xl font-bold">
            <ShoppingCart className="size-7 text-primary" />
            سبد خرید
            {totalItems > 0 && (
              <Badge className="bg-primary text-primary-foreground">
                {toPersianDigits(totalItems)}
              </Badge>
            )}
          </h1>
        </div>
      </header>
      <div className="flex-1 px-4 py-8">
        <div className="mx-auto max-w-6xl">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-6 py-20 text-center">
              <div className="grid size-32 place-items-center rounded-full bg-muted">
                <ShoppingCart className="size-16 text-muted-foreground" />
              </div>
              <div>
                <p className="text-xl font-bold text-foreground">سبد خرید شما خالی است</p>
                <p className="mt-2 text-muted-foreground">محصولات دلخواه خود را به سبد اضافه کنید</p>
              </div>
              <Link href="/" className="inline-flex items-center gap-2">
                <Button className="gap-2">
                  <ArrowLeft className="size-4" />
                  بازگشت به فروشگاه
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid gap-8 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <ScrollArea className="max-h-[60vh]">
                  <div className="space-y-3 pr-2">
                     {items.map((item) => (
                      <div key={item.productId} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3">
                        <ProductVisual
                          category={item.category as CategoryId}
                          brand={item.brand}
                          name={item.name}
                          subCategory={item.subCategory}
                          image={item.image}
                          size="sm"
                          square
                          hidePills
                          className="w-16 shrink-0"
                        />
                        <div className="flex min-w-0 flex-1 flex-col gap-1">
                          <p className="line-clamp-1 text-sm font-semibold text-slate-800">
                            {item.name}
                          </p>
                          <p className="text-xs text-slate-500">{item.brand}</p>
                          <p className="text-sm font-bold text-violet-600">
                            {formatPrice(item.price)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50">
                            <button
                              type="button"
                              onClick={() => updateQty(item.productId, item.qty - 1)}
                              disabled={item.qty <= 1}
                              className="grid size-7 place-items-center rounded-md text-slate-600 transition-colors hover:bg-slate-200/60 disabled:opacity-40"
                            >
                              <Minus className="size-3.5" />
                            </button>
                            <span className="w-6 text-center text-xs font-medium">
                              {toPersianDigits(item.qty)}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQty(item.productId, item.qty + 1)}
                              className="grid size-7 place-items-center rounded-md text-slate-600 transition-colors hover:bg-slate-200/60"
                            >
                              <Plus className="size-3.5" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(item.productId)}
                            className="grid size-7 place-items-center rounded-md text-rose-500 transition-colors hover:bg-rose-50"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>

              <div className="space-y-5">
                <div className="rounded-2xl border bg-muted/30 p-5">
                  <h3 className="mb-4 text-base font-bold">فاکتور نهایی</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">جمع کل</span>
                      <span className="font-medium">{formatPrice(totalPrice)}</span>
                    </div>
                    {totalSavings > 0 && (
                      <div className="flex justify-between text-violet-600">
                        <span>سود از تخفیف</span>
                        <span className="font-medium">{formatPrice(totalSavings)}</span>
                      </div>
                    )}
                    {appliedDiscount && (
                      <div className="flex justify-between text-violet-600">
                        <span className="flex items-center gap-1">
                          <Tag className="size-3.5" />
                          کد تخفیف ({appliedDiscount.code})
                        </span>
                        <span className="font-medium">− {formatPrice(discountAmount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="flex items-center gap-1">
                        <Truck className="size-3.5" />
                        هزینه ارسال
                      </span>
                      <span>{formatPrice(SHIPPING_COST_FLAT)}</span>
                    </div>
                    <Separator className="my-3" />
                    <div className="flex justify-between text-base">
                      <span className="font-bold">مبلغ قابل پرداخت</span>
                      <span className="font-extrabold text-primary">
                        {formatPrice(grandTotal)}
                      </span>
                    </div>
                  </div>

                  {!appliedDiscount && (
                    <div className="mt-4">
                      <Input
                        value={discountInput}
                        onChange={(e) => setDiscountInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleApplyDiscount()}
                        placeholder="کد تخفیف (مثلاً IRAN10)"
                        dir="ltr"
                        className="h-9 font-mono text-xs uppercase"
                      />
                    </div>
                  )}
                </div>

                <Button onClick={handleCheckout} size="lg" className="w-full gap-2">
                  تسویه حساب
                  <ArrowLeft className="size-4" />
                </Button>

<Link href="/" className="inline-flex w-full justify-center text-sm font-medium text-muted-foreground hover:text-primary">
                   بازگشت به فروشگاه
                 </Link>
               </div>
             </div>
           )}
         </div>
       </div>
     </div>
   )
}