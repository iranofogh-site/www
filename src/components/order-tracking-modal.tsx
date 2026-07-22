"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  X,
  Package,
  Truck,
  MapPin,
  CheckCircle2,
  Clock,
  Search,
  PackageCheck,
  Home,
  Phone,
  AlertCircle,
} from "lucide-react"
import { useUIStore } from "@/store/ui-store"
import { toPersianDigits, formatPrice, cn } from "@/lib/utils"
import { toast } from "sonner"

interface OrderStatus {
  id: string
  label: string
  desc: string
  icon: React.ElementType
  date?: string
  done: boolean
}

interface TrackedOrder {
  orderId: string
  status: "processing" | "shipped" | "delivering" | "delivered"
  customer: string
  phone: string
  address: string
  items: { name: string; qty: number; price: number }[]
  total: number
  shippingMethod: string
  estimatedDelivery: string
  timeline: OrderStatus[]
}

// Demo orders database (in production this would be a DB/API)
const demoOrders: Record<string, TrackedOrder> = {
  "IO-12345678": {
    orderId: "IO-12345678",
    status: "shipped",
    customer: "رضا کریمی",
    phone: "09123456789",
    address: "تهران، خیابان ولیعصر، کوچه ۱۲، پلاک ۳۴",
    items: [
      { name: "پروژکتور اپسون EB-FH52", qty: 1, price: 38500000 },
      { name: "دوربین دام داهوا DH-IPC-HDW2449T-S-PRO", qty: 2, price: 4850000 },
    ],
    total: 48200000,
    shippingMethod: "پست پیشتاز",
    estimatedDelivery: "۱۴۰۳/۰۹/۲۲",
    timeline: [
      { id: "s1", label: "ثبت سفارش", desc: "سفارش شما ثبت شد", icon: PackageCheck, date: "۱۴۰۳/۰۹/۱۹", done: true },
      { id: "s2", label: "تأیید و بسته‌بندی", desc: "سفارش تأیید و بسته‌بندی شد", icon: Package, date: "۱۴۰۳/۰۹/۱۹", done: true },
      { id: "s3", label: "ارسال از انبار", desc: "سفارش به شرکت پست تحویل داده شد", icon: Truck, date: "۱۴۰۳/۰۹/۲۰", done: true },
      { id: "s4", label: "در حال ارسال", desc: "ارسال به مقصد — در مسیر", icon: Truck, done: false },
      { id: "s5", label: "تحویل به مشتری", desc: "تحویل در مقصد", icon: Home, done: false },
    ],
  },
  "IO-87654321": {
    orderId: "IO-87654321",
    status: "delivered",
    customer: "مریم احمدی",
    phone: "09123456789",
    address: "اصفهان، خیابان چهارباغ، پلاک ۱۲۳",
    items: [{ name: "کیت کامل برق خورشیدی ۳ کیلووات", qty: 1, price: 58500000 }],
    total: 58500000,
    shippingMethod: "پست عادی",
    estimatedDelivery: "تحویل شده",
    timeline: [
      { id: "s1", label: "ثبت سفارش", desc: "سفارش شما ثبت شد", icon: PackageCheck, date: "۱۴۰۳/۰۹/۱۰", done: true },
      { id: "s2", label: "تأیید و بسته‌بندی", desc: "سفارش تأیید و بسته‌بندی شد", icon: Package, date: "۱۴۰۳/۰۹/۱۰", done: true },
      { id: "s3", label: "ارسال از انبار", desc: "سفارش به شرکت پست تحویل داده شد", icon: Truck, date: "۱۴۰۳/۰۹/۱۱", done: true },
      { id: "s4", label: "در حال ارسال", desc: "ارسال به مقصد", icon: Truck, date: "۱۴۰۳/۰۹/۱۲", done: true },
      { id: "s5", label: "تحویل به مشتری", desc: "تحویل در مقصل — امضا شده", icon: Home, date: "۱۴۰۳/۰۹/۱۴", done: true },
    ],
  },
}

export function OrderTrackingModal() {
  const open = useUIStore((s) => s.orderTrackingOpen)
  const setOpen = useUIStore((s) => s.setOrderTrackingOpen)

  const [orderId, setOrderId] = React.useState("")
  const [phone, setPhone] = React.useState("")
  const [order, setOrder] = React.useState<TrackedOrder | null>(null)
  const [notFound, setNotFound] = React.useState(false)
  const [loading, setLoading] = React.useState(false)

  const handleClose = () => {
    setOpen(false)
    setTimeout(() => {
      setOrderId("")
      setPhone("")
      setOrder(null)
      setNotFound(false)
    }, 300)
  }

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault()
    if (!orderId.trim() || !phone.trim()) {
      toast.error("شماره سفارش و موبایل را وارد کنید")
      return
    }
    setLoading(true)
    setNotFound(false)
    setOrder(null)
    // Simulate API call
    setTimeout(() => {
      const found = demoOrders[orderId.trim().toUpperCase()]
      if (found && phone.trim() === found.phone) {
        setOrder(found)
        toast.success("سفارش یافت شد")
      } else {
        setNotFound(true)
        toast.error("سفارشی با این اطلاعات یافت نشد")
      }
      setLoading(false)
    }, 800)
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent
        showCloseButton={false}
        className="top-[5%] max-w-2xl translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-2xl max-h-[90vh] shadow-xl"
      >
        <DialogHeader className="sr-only">
          <DialogTitle>پیگیری سفارش</DialogTitle>
          <DialogDescription>پیگیری وضعیت سفارش با شماره سفارش و موبایل</DialogDescription>
        </DialogHeader>

        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-border/60 bg-gradient-to-l from-violet-50 to-purple-50/40 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-primary/10 text-primary">
              <Package className="size-5" />
            </span>
            <div>
              <h2 className="text-base font-bold">پیگیری سفارش</h2>
              <p className="text-xs text-muted-foreground">
                وضعیت سفارش خود را پیگیری کنید
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            aria-label="بستن"
            className="grid size-9 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="max-h-[70vh] overflow-y-auto scrollbar-thin p-5">
          {/* Search form */}
          <form onSubmit={handleTrack} className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-xs">شماره سفارش</Label>
                <div className="relative">
                  <Search className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={orderId}
                    onChange={(e) => setOrderId(e.target.value)}
                    placeholder="IO-12345678"
                    dir="ltr"
                    className="h-11 pr-9 text-left"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">شماره موبایل</Label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="09123456789"
                    dir="ltr"
                    className="h-11 pr-9 text-left"
                  />
                </div>
              </div>
            </div>
            <Button type="submit" disabled={loading} className="w-full gap-2">
              {loading ? (
                <>
                  <Clock className="size-4 animate-spin" />
                  در حال جستجو...
                </>
              ) : (
                <>
                  <Search className="size-4" />
                  پیگیری سفارش
                </>
              )}
            </Button>
          </form>

          {/* Demo hint */}
          {!order && !notFound && (
            <div className="mt-3 rounded-xl border border-dashed border-border bg-muted/30 p-3 text-center text-xs text-muted-foreground">
              💡 برای تست از شماره سفارش <span dir="ltr" className="font-mono font-bold text-primary">IO-12345678</span> و موبایل <span dir="ltr" className="font-mono font-bold text-primary">09123456789</span> استفاده کنید
            </div>
          )}

          <AnimatePresence mode="wait">
            {/* Not found */}
            {notFound && (
              <motion.div
                key="not-found"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-5 flex flex-col items-center rounded-xl border border-amber-200 bg-amber-50 p-6 text-center"
              >
                <AlertCircle className="mb-2 size-10 text-amber-500" />
                <p className="font-medium text-amber-800">سفارشی یافت نشد</p>
                <p className="mt-1 text-xs text-amber-700">
                  شماره سفارش یا موبایل اشتباه است. لطفاً مجدد بررسی کنید یا با پشتیبانی تماس بگیرید.
                </p>
              </motion.div>
            )}

            {/* Order result */}
            {order && (
              <motion.div
                key="order"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-5 space-y-4"
              >
                {/* Order summary card */}
                <div className="rounded-xl border border-border/60 bg-muted/20 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">شماره سفارش</p>
                      <p dir="ltr" className="font-mono text-right text-sm font-bold text-primary">
                        {order.orderId}
                      </p>
                    </div>
                    <StatusBadge status={order.status} />
                  </div>
                  <Separator className="my-3" />
                  <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
                    <InfoRow icon={Home} label="مشتری" value={order.customer} />
                    <InfoRow icon={Truck} label="روش ارسال" value={order.shippingMethod} />
                    <InfoRow icon={MapPin} label="آدرس" value={order.address} />
                    <InfoRow icon={Clock} label="تحویل تخمینی" value={order.estimatedDelivery} />
                  </div>
                </div>

                {/* Timeline */}
                <div>
                  <h3 className="mb-3 text-sm font-bold">مراحل سفارش</h3>
                  <div className="relative space-y-1">
                    {order.timeline.map((step, idx) => {
                      const Icon = step.icon
                      const isLast = idx === order.timeline.length - 1
                      return (
                        <motion.div
                          key={step.id}
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.1 }}
                          className="relative flex gap-3 pb-6"
                        >
                          {/* connector line */}
                          {!isLast && (
                            <div
                              className={cn(
                                "absolute right-[18px] top-10 h-full w-0.5",
                                step.done ? "bg-primary" : "bg-border",
                              )}
                            />
                          )}
                          {/* icon circle */}
                          <div
                            className={cn(
                              "relative z-10 grid size-9 shrink-0 place-items-center rounded-full ring-4 ring-background transition-colors",
                              step.done
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted text-muted-foreground",
                            )}
                          >
                            <Icon className="size-4" />
                          </div>
                          {/* content */}
                          <div className="flex-1 pt-1">
                            <div className="flex items-center gap-2">
                              <p className={cn("text-sm font-medium", step.done ? "text-foreground" : "text-muted-foreground")}>
                                {step.label}
                              </p>
                              {step.done && (
                                <CheckCircle2 className="size-4 text-violet-500" />
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground">{step.desc}</p>
                            {step.date && (
                              <p className="mt-0.5 text-[10px] text-muted-foreground/70">
                                {step.date}
                              </p>
                            )}
                          </div>
                        </motion.div>
                      )
                    })}
                  </div>
                </div>

                {/* Items */}
                <div>
                  <h3 className="mb-2 text-sm font-bold">اقلام سفارش</h3>
                   <div className="space-y-2">
                     {order.items.map((item, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between rounded-lg border border-border/40 p-3 text-sm"
                      >
                        <div className="flex-1">
                          <p className="font-medium">{item.name}</p>
                          <p className="text-xs text-muted-foreground">
                            تعداد: {toPersianDigits(item.qty)}
                          </p>
                        </div>
                        <span className="font-bold text-violet-600">{formatPrice(item.price * item.qty)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center justify-between rounded-lg bg-primary/5 px-4 py-2.5">
                    <span className="text-sm font-medium">مبلغ کل</span>
                    <span className="text-base font-bold text-primary">
                      {formatPrice(order.total)}
                    </span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function StatusBadge({ status }: { status: TrackedOrder["status"] }) {
  const config = {
    processing: { label: "در حال پردازش", className: "bg-amber-100 text-amber-700" },
    shipped: { label: "ارسال شده", className: "bg-violet-100 text-violet-700" },
    delivering: { label: "در حال ارسال", className: "bg-blue-100 text-blue-700" },
    delivered: { label: "تحویل شده", className: "bg-violet-100 text-violet-700" },
  }
  const c = config[status]
  return (
    <span className={cn("rounded-full px-3 py-1 text-xs font-medium", c.className)}>
      {c.label}
    </span>
  )
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType
  label: string
  value: string
}) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="size-3.5 shrink-0 text-muted-foreground" />
      <span className="text-muted-foreground">{label}:</span>
      <span className="font-medium">{value}</span>
    </div>
  )
}
