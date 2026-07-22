"use client"

import Link from "next/link"
import * as React from "react"
import Image from "next/image"
import {
  Sun,
  Moon,
  User,
  Phone,
  Search,
  ChevronDown,
  Home,
} from "lucide-react"
import { useTheme } from "next-themes"
import { usePathname } from "next/navigation"
import { Icon } from "@/components/icon"
import { AnimatedHamburger } from "@/components/animated-hamburger"
import { MegaMenu } from "@/components/mega-menu"
import { FloatingChatButton } from "@/components/floating-chat-button"

import { mainNav, companyInfo } from "@/data/site-data"
import { cn, toPersianDigits } from "@/lib/utils"
import { useUIStore } from "@/store/ui-store"
import { useCartStore } from "@/store/cart-store"
import { useUserStore } from "@/store/user-store"
import type { CategoryId } from "@/lib/types"

interface ActionButtonProps {
  icon: React.ReactNode
  label: string
  count?: number
  onClick: () => void
  highlight?: boolean
  className?: string
  title?: string
}

export function ActionButton({
  icon,
  label,
  count,
  onClick,
  highlight,
  className,
  title,
}: ActionButtonProps) {
  // Build an accessible label that announces the badge count to screen readers,
  // e.g. "سبد خرید، ۳ کالا". Falls back to the plain label when count is 0/none.
  const accessibleLabel =
    count !== undefined && count > 0
      ? `${label}، ${toPersianDigits(count)} کالا`
      : label
  return (
    <button
      type="button"
      aria-label={accessibleLabel}
      title={title}
      onClick={onClick}
      suppressHydrationWarning
      className={cn(
        "relative inline-flex size-10 items-center justify-center rounded-full transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
        highlight
          ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/30"
          : "text-slate-600 hover:bg-slate-100 hover:text-primary shadow-sm hover:shadow-md",
        className,
      )}
    >
      {icon}
      {count !== undefined && count > 0 && (
        <span
          aria-hidden="true"
          className="absolute -right-1 -top-1 flex min-w-[18px] items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white shadow ring-2 ring-white"
        >
          {toPersianDigits(count)}
        </span>
      )}
    </button>
  )
}

export function SiteHeader() {
  const pathname = usePathname()
  const {
    setSearchOpen,
    setCartOpen,
    setMobileNavOpen,
    setOtpLoginOpen,
    mobileNavOpen,
    activeCategory,
  } = useUIStore()

  const isUserAuth = useUserStore((s) => s.isAuthenticated)
  const cartCount = useCartStore((s) => s.totalItems())
  const { theme, setTheme } = useTheme()
  const [activeMega, setActiveMega] = React.useState<CategoryId | null>(null)
  const megaTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  const isHome = pathname === "/"

  // Global keyboard shortcuts:
  //   "/" → open search (in addition to ⌘K)
  // Only triggers when not typing in an input/textarea/contenteditable.
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/") return
      const t = e.target as HTMLElement | null
      const tag = t?.tagName
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        t?.isContentEditable ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      ) {
        return
      }
      e.preventDefault()
      setSearchOpen(true)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [setSearchOpen])

  const handleLogoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    if (window.location.pathname === "/") {
      window.scrollTo({ top: 0, behavior: "smooth" })
    } else {
      window.location.href = "/"
    }
  }

  const openMega = (cat: CategoryId) => {
    if (megaTimer.current) clearTimeout(megaTimer.current)
    setActiveMega(cat)
  }
  const closeMegaDelayed = () => {
    if (megaTimer.current) clearTimeout(megaTimer.current)
    megaTimer.current = setTimeout(() => setActiveMega(null), 150)
  }

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string, cat?: CategoryId) => {
    e.preventDefault()
    if (cat) useUIStore.getState().setActiveCategory(cat)
    if (href.startsWith("/")) {
      window.location.assign(href)
      return
    }
    setTimeout(() => {
      const id = href.replace("#", "")
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })
    }, 250)
  }

  return (
    <>
      {/* Skip to main content — visually hidden, visible on keyboard focus */}
      <a
        href="#home"
        title="پرش به محتوای اصلی"
        className="sr-only focus:not-sr-only focus:fixed focus:right-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-primary/40"
      >
        پرش به محتوای اصلی
      </a>
      <header
        className="fixed top-0 left-0 right-0 z-50 w-full bg-background shadow-md"
        dir="rtl"
      >
         <div className="mx-auto max-w-7xl w-full px-3 sm:px-4 md:px-6 lg:px-8">
            {/* Top row — 3-column grid for perfect center */}
            <div className="grid grid-cols-[1fr_auto_1fr] items-center h-14 sm:h-14 md:h-16">
                {/* RIGHT: Back (non-home) + Hamburger (mobile) + Phone (mobile) */}
                {/* Desktop: Contact (phone) + Search live here on the right. */}
                <div className="flex items-center gap-1">
                  {!isHome && (
                    <button
                      type="button"
                      onClick={() => {
                        if (window.location.pathname === "/") {
                          window.scrollTo({ top: 0, behavior: "smooth" })
                        } else {
                          window.location.href = "/"
                        }
                      }}
                      className="inline-flex size-10 items-center justify-center rounded-full bg-violet-600 text-white shadow-sm shadow-violet-500/20 transition-all hover:bg-violet-700"
                      title="بازگشت به صفحه اصلی"
                    >
                      <Home size={18} />
                    </button>
                  )}
                  <AnimatedHamburger
                    open={mobileNavOpen}
                    onClick={() => setMobileNavOpen(!mobileNavOpen)}
                    className="lg:hidden"
                  />
                 <a
                   href={`tel:${companyInfo.phone.replace(/[^\d+]/g, "")}`}
                   className="inline-flex size-10 items-center justify-center rounded-full bg-emerald-500 text-white shadow-sm shadow-emerald-500/20 transition-all hover:bg-emerald-600 lg:hidden"
                   dir="ltr"
                   title="تماس تلفنی"
                 >
                   <Phone size={18} />
                 </a>
                 {/* Desktop contact (phone) */}
                 <a
                   href={`tel:${companyInfo.phone.replace(/[^\d+]/g, "")}`}
                   className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white shadow-sm shadow-emerald-500/20 transition-all hover:bg-emerald-600"
                   dir="ltr"
                   title="تماس تلفنی"
                 >
                   <Phone size={14} />
                   {companyInfo.phone}
                 </a>
                  {/* Desktop search */}
                  <div className="hidden lg:block">
                    <button
                      type="button"
                      onClick={() => setSearchOpen(true)}
                      className="relative inline-flex size-10 items-center justify-center rounded-full text-slate-600 transition-all hover:bg-slate-100 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                      title="جستجو"
                    >
                      <Search className="size-5" />
                    </button>
                  </div>
               </div>

               {/* CENTER: Logo */}
               <div className="flex items-center justify-center">
                  <Link
                    href="/"
                    onClick={handleLogoClick}
                    aria-label="ایران افق | Iran Ofogh — صفحه اصلی"
                    title="ایران افق | Iran Ofogh — صفحه اصلی"
                    className="flex shrink-0 items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 rounded-xl"
                  >
                    <div className="relative size-10 sm:size-12 shrink-0">
                      <Image
                        src="/images/logo/logo_transparent_circle.png"
                        alt="ایران افق | Iran Ofogh"
                        fill
                        className="object-contain"
                        priority
                      />
                    </div>
                     <div className="flex-col sm:flex">
                       <span className="text-sm font-extrabold text-slate-900 leading-tight sm:text-base md:text-lg">ایران افق</span>
                       <span className="hidden text-[11px] text-muted-foreground font-medium leading-tight sm:block sm:text-xs">تخصصی‌ترین مرجع تجهیزات حرفه‌ای</span>
                     </div>
                  </Link>
               </div>

               {/* LEFT: Theme + User + Cart (desktop: user sits next to cart) */}
               <div className="flex items-center justify-end gap-0.5 sm:gap-1">
                  <button
                    type="button"
                    onClick={() => setSearchOpen(true)}
                    className="relative inline-flex size-10 items-center justify-center rounded-full text-slate-600 transition-all hover:bg-slate-100 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 lg:hidden"
                    title="جستجو"
                  >
                    <Icon name="Search" size={20} />
                  </button>
                <button
                  type="button"
                  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                  className="relative inline-flex size-10 items-center justify-center rounded-full text-slate-600 transition-all hover:bg-slate-100 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                  title={theme === "dark" ? "حالت روز" : "حالت شب"}
                >
                  {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
                </button>
                  {isUserAuth ? (
                    <Link
                      href="/user"
                      title="حساب کاربری"
                      className="hidden lg:inline-flex relative size-10 items-center justify-center rounded-full text-slate-600 transition-all hover:bg-slate-100 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 fx-btn-pull"
                    >
                      <User size={20} />
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setOtpLoginOpen(true)}
                      className="hidden lg:inline-flex relative size-10 items-center justify-center rounded-full text-slate-600 transition-all hover:bg-slate-100 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 fx-btn-pull"
                      title="حساب کاربری"
                    >
                      <User size={20} />
                    </button>
                  )}
                <ActionButton
                  icon={<Icon name="ShoppingCart" size={20} />}
                  label="سبد خرید"
                  count={cartCount}
                  onClick={() => setCartOpen(true)}
                  highlight
                  title="سبد خرید"
                />
              </div>
            </div>

            {isHome && (
            <nav
              role="navigation"
              aria-label="ناوبری اصلی"
              className="hidden lg:flex items-center h-10 mt-1"
            >
              <ul className="flex flex-1 flex-wrap items-center justify-center gap-x-2 gap-y-0.5">
                {mainNav.map((link) => {
                  const isCategory = !!link.category
                  const isCurrent =
                    !!link.category && link.category === activeCategory
                  const href = link.href
                  return (
                    <li
                      key={link.label}
                      className="relative"
                      onMouseEnter={() =>
                        link.category && openMega(link.category)
                      }
                      onMouseLeave={closeMegaDelayed}
                    >
                      <a
                        href={href}
                        onClick={(e) => handleNavClick(e, href, link.category)}
                        aria-current={isCurrent ? "page" : undefined}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                          isCurrent
                            ? "text-primary"
                            : isCategory
                              ? "text-slate-700 hover:bg-slate-50 hover:text-primary"
                              : "text-slate-600 hover:text-primary",
                        )}
                         >
                        {!isCategory && link.icon && (
                          <Icon name={link.icon} size={16} className="text-slate-500" />
                        )}
                        {link.label}
                        {isCategory && (
                         <ChevronDown
                           className={cn(
                             "size-3.5 text-slate-400 transition-transform",
                             activeMega === link.category && "rotate-180",
                           )}
                         />
                       )}
                     </a>
                     {isCategory && link.category && (
                       <MegaMenu
                         category={link.category}
                         open={activeMega === link.category}
                         onClose={() => setActiveMega(null)}
                       />
                     )}
                   </li>
                 )
                 })}
               </ul>

            </nav>
          )}
            </div>
      </header>
      <FloatingChatButton />
    </>
  )
}
