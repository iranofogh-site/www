"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, ShoppingBag } from "lucide-react"
import { cn } from "@/lib/utils"
import { products } from "@/data/products"

const PERSIAN_NAMES = [
  "محمد رضایی",
  "فاطمه حسینی",
  "علی محمدی",
  "زهرا کریمی",
  "حسین احمدی",
  "مریم موسوی",
  "رضا نوری",
  "سارا صادقی",
  "امیر تهرانی",
  "نرگس شریفی",
  "مهدی قاسمی",
  "الهام رحیمی",
  "بهراد کاظمی",
  "پریسا جعفری",
  "آرش بابایی",
  "نگار سلیمانی",
  "سینا مرادی",
  "آنیتا فتحی",
]

const CITIES = [
  "تهران",
  "مشهد",
  "اصفهان",
  "شیراز",
  "تبریز",
  "کرج",
  "اهواز",
  "قم",
  "رشت",
  "کرمانشاه",
  "ارومیه",
  "زاهدان",
]

const AVATAR_GRADIENTS = [
  "from-violet-500 to-purple-600",
  "from-amber-500 to-orange-600",
  "from-rose-500 to-pink-600",
  "from-purple-500 to-violet-600",
  "from-orange-500 to-red-500",
  "from-violet-500 to-purple-600",
  "from-violet-500 to-purple-600",
]

const TIME_AGO = [
  "همین الان",
  "۱ دقیقه پیش",
  "۲ دقیقه پیش",
  "۳ دقیقه پیش",
  "۵ دقیقه پیش",
  "۸ دقیقه پیش",
  "۱۲ دقیقه پیش",
]

interface SocialNotification {
  id: string
  name: string
  city: string
  productName: string
  timeAgo: string
  avatarGradient: string
  initial: string
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function makeNotification(): SocialNotification {
  const name = pick(PERSIAN_NAMES)
  const product = pick(products)
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name,
    city: pick(CITIES),
    productName: product.name,
    timeAgo: pick(TIME_AGO),
    avatarGradient: pick(AVATAR_GRADIENTS),
    initial: name.charAt(0),
  }
}

export function SocialProof() {
  const [current, setCurrent] = React.useState<SocialNotification | null>(null)
  const [visible, setVisible] = React.useState(false)

  // Cycle: show notification for 5s, then wait 15–20s, repeat.
  React.useEffect(() => {
    let showTimer: ReturnType<typeof setTimeout>
    let dismissTimer: ReturnType<typeof setTimeout>

    const scheduleShow = (delay: number) => {
      showTimer = setTimeout(() => {
        setCurrent(makeNotification())
        setVisible(true)
        // auto dismiss after 5s
        dismissTimer = setTimeout(() => {
          setVisible(false)
          // small delay so exit animation finishes, then schedule next
          scheduleShow(15000 + Math.random() * 5000)
        }, 5000)
      }, delay)
    }

    // First appearance after a brief delay so it doesn't pop on page load
    scheduleShow(7000)

    return () => {
      clearTimeout(showTimer)
      clearTimeout(dismissTimer)
    }
  }, [])

  const handleClose = React.useCallback(() => {
    setVisible(false)
  }, [])

  return (
    <div
      className="pointer-events-none fixed bottom-48 left-4 z-40 flex max-w-[300px] flex-col gap-2 sm:max-w-[320px]"
      dir="rtl"
      aria-live="polite"
    >
      <AnimatePresence>
        {visible && current && (
          <motion.div
            key={current.id}
            initial={{ opacity: 0, x: -90, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: -90, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 280, damping: 24 }}
            className="pointer-events-auto relative overflow-hidden rounded-xl border border-border/70 bg-background/95 p-3 shadow-xl ring-1 ring-black/5 backdrop-blur"
          >
            <button
              onClick={handleClose}
              aria-label="بستن اعلان"
              className="absolute left-2 top-2 grid size-6 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>

            <div className="flex items-center gap-2.5 pe-6">
              {/* Avatar */}
              <div
                className={cn(
                  "grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br text-sm font-bold text-white shadow-inner",
                  current.avatarGradient,
                )}
                aria-hidden
              >
                {current.initial}
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs leading-tight">
                  <span className="font-semibold text-foreground">
                    {current.name}
                  </span>
                  <span className="text-muted-foreground"> از {current.city}</span>
                </p>
                <p className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground">
                  <ShoppingBag className="size-3 shrink-0 text-violet-500" />
                  <span className="line-clamp-1">{current.productName}</span>
                </p>
                <p className="mt-1 text-[10px] text-muted-foreground">
                  <span className="font-medium text-foreground/80">الان خرید کرد</span>
                  <span className="mx-1 text-muted-foreground/60">•</span>
                  {current.timeAgo}
                </p>
              </div>
            </div>

            {/* Auto-dismiss progress bar */}
            <motion.div
              className="absolute bottom-0 right-0 h-0.5 bg-violet-500/80"
              initial={{ width: "100%" }}
              animate={{ width: "0%" }}
              transition={{ duration: 5, ease: "linear" }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
