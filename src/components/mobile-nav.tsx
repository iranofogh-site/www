"use client"

import Link from "next/link"
import * as React from "react"
import {
  Phone,
  Clock,
  User,
  ChevronLeft,
  Heart,
  GitCompareArrows,
  ShoppingCart,
  Bell,
  BellRing,
  PackageSearch,
} from "lucide-react"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { Icon } from "@/components/icon"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ProductVisual } from "@/components/product-visual"
import { categories, mainNav, companyInfo, faqs } from "@/data/site-data"
import { getProductsByCategory } from "@/data/products"
import { cn, formatPrice, toPersianDigits } from "@/lib/utils"
import { useUIStore } from "@/store/ui-store"
import { useUserStore } from "@/store/user-store"
import { useCartStore } from "@/store/cart-store"
import { useWishlistStore } from "@/store/wishlist-store"
import { useCompareStore } from "@/store/compare-store"
import { useNotificationStore } from "@/store/notification-store"
import type { CategoryId } from "@/lib/types"

function CartPreview() {
  const items = useCartStore((s) => s.items)
  const setOpen = useUIStore((s) => s.setMobileNavOpen)
  const setCartOpen = useUIStore((s) => s.setCartOpen)

  if (items.length === 0) return null

  return (
    <div className="mb-4 rounded-xl border border-slate-200 bg-white p-3">
      <p className="mb-2 text-xs font-bold text-slate-700">سبد خرید</p>
      <div className="space-y-2">
        {items.slice(0, 3).map((item) => (
          <div key={item.productId} className="flex items-center gap-2">
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-md border border-slate-100">
              <ProductVisual
                category={item.category as CategoryId}
                brand={item.brand}
                name={item.name}
                subCategory={item.subCategory}
                size="sm"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-slate-800">{item.name}</p>
                  <p className="text-[11px] font-bold text-violet-600">
                    {formatPrice(item.price)} × {toPersianDigits(item.qty)}
              </p>
            </div>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => {
          setOpen(false)
          setTimeout(() => setCartOpen(true), 200)
        }}
        className="mt-2 w-full rounded-lg bg-violet-600 py-2.5 text-xs font-bold text-white transition-colors hover:bg-violet-700 min-h-[44px]"
      >
        مشاهده سبد خرید
      </button>
    </div>
  )
}

export function MobileNav() {
  const open = useUIStore((s) => s.mobileNavOpen)
  const setOpen = useUIStore((s) => s.setMobileNavOpen)
  const setActiveCategory = useUIStore((s) => s.setActiveCategory)
  const setDetail = useUIStore((s) => s.setDetail)
  const setOtpLoginModalOpen = useUIStore((s) => s.setOtpLoginOpen)
  const isUserAuth = useUserStore((s) => s.isAuthenticated)
  const userPhone = useUserStore((s) => s.user?.phone ?? "")
  const wishlistCount = useWishlistStore((s) => s.items.length)
  const compareCount = useCompareStore((s) => s.items.length)
  const unreadCount = useNotificationStore((s) => s.unreadCount)
  const setWishlistOpen = useUIStore((s) => s.setWishlistOpen)
  const setCompareOpen = useUIStore((s) => s.setCompareOpen)
  const setOrderTrackingOpen = useUIStore((s) => s.setOrderTrackingOpen)
  const setNotificationsOpen = useNotificationStore((s) => s.setOpen)
  const setCartOpen = useUIStore((s) => s.setCartOpen)

  const handleNavClick = (href: string, cat?: CategoryId) => {
    setOpen(false)
    if (cat) setActiveCategory(cat)
    if (href.startsWith("/")) {
      window.location.assign(href)
      return
    }
    setTimeout(() => {
      if (typeof window !== "undefined") {
        const id = href.replace("#", "")
        const el = document.getElementById(id)
        el?.scrollIntoView({ behavior: "smooth" })
      }
    }, 250)
  }

  const handlePickProduct = (cat: CategoryId, id: string) => {
    const product = getProductsByCategory(cat).find((p) => p.id === id)
    if (product) {
      setOpen(false)
      setTimeout(() => setDetail(product), 250)
    }
  }

  const handleLogin = () => {
    setOpen(false)
    setTimeout(() => setOtpLoginModalOpen(true), 250)
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent
        side="right"
        className="flex w-[88%] max-w-sm flex-col gap-0 p-0"
      >
        <SheetHeader className="border-b border-slate-100 p-4">
          <SheetTitle className="text-center text-base font-extrabold text-slate-900">
            ایران افق | Iran Ofogh
            <span className="block text-[10px] font-medium text-slate-500">
              {companyInfo.slogan}
            </span>
          </SheetTitle>
          <SheetDescription className="sr-only">
            منوی ناوبری موبایل
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="flex-1">
          <div className="p-4">
            {/* Login CTA */}
            {isUserAuth ? (
              <Link
                href="/user"
                onClick={() => setOpen(false)}
                className="mb-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 py-3 text-sm font-bold text-white min-h-[44px]"
              >
                <User className="size-4" />
                {userPhone.replace(/^(\+98|0)?9/, "۰۹")}
              </Link>
            ) : (
              <Button
                type="button"
                onClick={handleLogin}
                className="w-full gap-2 min-h-[44px]"
              >
                <User className="size-4" />
                ورود / ثبت‌نام
              </Button>
            )}

            {/* Categories accordion */}
            <Accordion
              type="multiple"
              defaultValue={[]}
              className="w-full rounded-xl border border-slate-200 bg-white px-2"
            >
              {categories.map((cat) => {
                const items = getProductsByCategory(cat.id).slice(0, 4)
                return (
                  <AccordionItem
                    key={cat.id}
                    value={`cat-${cat.id}`}
                    className="border-b border-slate-100 last:border-b-0"
                  >
                    <AccordionTrigger className="gap-2 px-2 py-2.5 hover:no-underline">
                      <span className="flex items-center gap-2">
                        <span
                          className={cn(
                            "grid size-7 place-items-center rounded-md bg-gradient-to-br text-white",
                            cat.color,
                          )}
                        >
                          <Icon name={cat.icon} size={14} />
                        </span>
                        <span className="text-[13px] font-bold text-slate-800">
                          {cat.name}
                        </span>
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="px-2 pb-2">
                      <button
                        type="button"
                        onClick={() => handleNavClick(`/category/${cat.id}`, cat.id)}
                        className="mb-2 inline-flex min-h-[44px] items-center gap-1 rounded-lg px-3 text-[11px] font-semibold text-primary hover:underline"
                      >
                        مشاهده همه {cat.name}
                        <ChevronLeft className="size-3" />
                      </button>
                      <ul className="space-y-1">
                         {items.map((p) => (
                          <li key={p.id}>
                            <button
                              type="button"
                              onClick={() => handlePickProduct(cat.id, p.id)}
                              className="flex w-full items-center gap-2 rounded-md p-2 min-h-[44px] text-right transition-colors hover:bg-slate-50"
                            >
                              <div className="w-11 shrink-0 overflow-hidden rounded">
                                 <ProductVisual
                                   category={p.category}
                                   brand={p.brand}
                                   name={p.name}
                                   subCategory={p.subCategory}
                                   size="sm"
                                   square
                                 />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-[10px] font-medium text-slate-700">
                                  {p.name}
                                </p>
                                <p className="text-[10px] font-bold text-violet-600">
                                  {formatPrice(p.price)}
                                </p>
                              </div>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </AccordionContent>
                  </AccordionItem>
                )
              })}
            </Accordion>

            {/* FAQ accordion */}
            <Accordion type="single" collapsible className="mt-3 w-full rounded-xl border border-slate-200 bg-white px-2">
              <AccordionItem value="faq" className="border-b border-slate-100 last:border-b-0">
                <AccordionTrigger className="gap-2 px-2 py-2.5 hover:no-underline">
                  <span className="flex items-center gap-2">
                    <span className="grid size-7 place-items-center rounded-md bg-gradient-to-br from-indigo-500 to-blue-600 text-white">
                      <Icon name="HelpCircle" size={14} />
                    </span>
                    <span className="text-[13px] font-bold text-slate-800">سوالات متداول</span>
                  </span>
                </AccordionTrigger>
                <AccordionContent className="px-2 pb-2">
                  <ul className="space-y-1">
                    {faqs.slice(0, 8).map((f) => (
                      <li key={f.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setOpen(false)
                            setTimeout(() => {
                              const el = document.getElementById("faq")
                              el?.scrollIntoView({ behavior: "smooth" })
                            }, 200)
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-3 min-h-[44px] text-right text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-primary"
                        >
                          {f.question}
                        </button>
                      </li>
                    ))}
                  </ul>
                </AccordionContent>
              </AccordionItem>
            </Accordion>

            {/* Other nav links */}
            <nav className="mt-4 rounded-xl border border-slate-200 bg-white p-1.5">
                {mainNav
                   .filter((l) => !l.category && l.label !== "سبد خرید")
                   .map((link) => {
                  const href = link.href
                  return (
                  <a
                    key={link.label}
                    href={href}
                    onClick={(e) => {
                      e.preventDefault()
                      handleNavClick(href)
                    }}
                    className="flex items-center justify-between rounded-lg px-3 py-3 min-h-[44px] text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-primary"
                  >
                    <span className="flex items-center gap-2">
                    <Icon name={link.icon || "ChevronLeft"} size={14} className="text-slate-400" />
                    <span>{link.label}</span>
                  </span>
                    <ChevronLeft className="size-4 text-slate-400" />
                  </a>
                  )
                })}
            </nav>

             {/* Cart preview */}
             <CartPreview />

              {/* Quick features */}
             <div className="mt-4 grid grid-cols-2 gap-2">
               <button
                 type="button"
                 onClick={() => {
                   setOpen(false)
                   setTimeout(() => setWishlistOpen(true), 200)
                 }}
                 className="flex flex-row-reverse items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white p-3 text-sm font-medium text-slate-700 transition-colors hover:border-rose-200 hover:bg-rose-50/50 hover:text-rose-700"
               >
                 <Heart className="size-4 shrink-0 text-rose-500" />
                 <span className="truncate">علاقه‌مندی‌ها</span>
                 {wishlistCount > 0 && (
                   <span className="flex min-w-[18px] items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white shadow ring-2 ring-white">
                     {toPersianDigits(wishlistCount)}
                   </span>
                 )}
               </button>
               <button
                 type="button"
                 onClick={() => {
                   setOpen(false)
                   setTimeout(() => setCompareOpen(true), 200)
                 }}
                 className="flex flex-row-reverse items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white p-3 text-sm font-medium text-slate-700 transition-colors hover:border-violet-200 hover:bg-violet-50/50 hover:text-violet-700"
               >
                 <GitCompareArrows className="size-4 shrink-0 text-violet-500" />
                 <span className="truncate">مقایسه</span>
                 {compareCount > 0 && (
                   <span className="flex min-w-[18px] items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white shadow ring-2 ring-white">
                     {toPersianDigits(compareCount)}
                   </span>
                 )}
               </button>
               <button
                 type="button"
                 onClick={() => {
                   setOpen(false)
                   setTimeout(() => setCartOpen(true), 200)
                 }}
                 className="flex flex-row-reverse items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white p-3 text-sm font-medium text-slate-700 transition-colors hover:border-violet-200 hover:bg-violet-50/50 hover:text-violet-700"
               >
                 <ShoppingCart className="size-4 shrink-0 text-violet-500" />
                 <span className="truncate">سبد خرید</span>
               </button>
               <button
                 type="button"
                 onClick={() => {
                   setOpen(false)
                   setTimeout(() => setNotificationsOpen(true), 200)
                 }}
                 className="group flex flex-row-reverse items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white p-3 text-sm font-medium text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-500 hover:text-white"
               >
                 <Bell className="size-4 shrink-0 text-indigo-500 group-hover:text-white" />
                 <span className="truncate">اعلان‌ها</span>
                 {unreadCount > 0 && (
                   <span className="flex min-w-[18px] items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white shadow ring-2 ring-white">
                     {toPersianDigits(unreadCount)}
                   </span>
                 )}
               </button>
               <button
                 type="button"
                 onClick={() => {
                   setOpen(false)
                   setTimeout(() => setOrderTrackingOpen(true), 200)
                 }}
                 className="group col-span-2 flex flex-row-reverse items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white p-3 text-sm font-medium text-slate-700 transition-colors hover:border-sky-300 hover:bg-sky-500 hover:text-white"
               >
                 <PackageSearch className="size-4 shrink-0 text-sky-500 group-hover:text-white" />
                 <span className="truncate">پیگیری سفارش</span>
               </button>
             </div>

            {/* Contact info */}
            <div className="mt-4 rounded-xl border border-slate-200 bg-gradient-to-br from-violet-50 to-purple-50/50 p-4">
              <p className="mb-2 text-xs font-semibold text-violet-800">
                تماس با ما
              </p>
              <div className="space-y-1.5 text-xs text-slate-700">
                <div className="flex items-center gap-2">
                  <Phone className="size-3.5 text-violet-600" />
                  <a href={`tel:${companyInfo.phone.replace(/[^\d]/g, "")}`} dir="ltr" className="font-medium text-slate-700 transition-colors hover:text-primary">
                    {toPersianDigits(companyInfo.phone)}
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="size-3.5 text-violet-600" />
                  <span>{companyInfo.workingHours}</span>
                </div>
              </div>
            </div>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  )
}
