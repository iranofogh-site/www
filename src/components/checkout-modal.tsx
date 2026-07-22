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
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  ShoppingCart,
  Truck,
  CreditCard,
  CheckCircle2,
  Check,
  ArrowLeft,
  ArrowRight,
  X,
  MapPin,
  User,
  Phone,
  Mail,
  Home,
  ShieldCheck,
  PartyPopper,
} from "lucide-react"
import { useUIStore } from "@/store/ui-store"
import { useCartStore } from "@/store/cart-store"
import { useUserStore } from "@/store/user-store"
import { formatPrice, toPersianDigits, cn } from "@/lib/utils"
import { toast } from "sonner"

type Step = 0 | 1 | 2 | 3

const steps = [
  { id: 0, label: "اطلاعات ارسال", icon: MapPin },
  { id: 1, label: "روش پرداخت", icon: CreditCard },
  { id: 2, label: "بررسی سفارش", icon: Check },
  { id: 3, label: "تأیید نهایی", icon: PartyPopper },
]

const provinces = [
  "تهران", "اصفهان", "فارس", "خراسان رضوی", "آذربایجان شرقی", "مازندران",
  "گیلان", "کرمان", "یزد", "البرز", "قم", "زنجان", "گلستان", "هرمزگان",
  "بوشهر", "سیستان و بلوچستان", "کردستان", "کرمانشاه", "همدان", "مرکزی",
  "لرستان", "خوزستان", "چهارمحال و بختیاری", "کهگیلویه و بویراحمد", "اردبیل",
  "آذربایجان غربی", "ایلام", "سمنان", "خراسان شمالی", "خراسان جنوبی",
]

const shippingMethods = [
  { id: "standard", label: "پست عادی", desc: "۳ تا ۵ روز کاری", price: 0, icon: Truck },
  { id: "express", label: "پست پیشتاز", desc: "۱ تا ۳ روز کاری", price: 150000, icon: Truck },
  { id: "instant", label: "ارسال فوری (تهران)", desc: "همان روز", price: 300000, icon: Truck },
]

const paymentMethods = [
  { id: "online", label: "پرداخت آنلاین", desc: "درگاه بانکی معتبر", icon: CreditCard },
  { id: "cod", label: "پرداخت در محل", desc: "فقط در تهران", icon: ShieldCheck },
  { id: "card", label: "کارت به کارت", desc: "ارسال فیش پس از پرداخت", icon: CreditCard },
]

export function CheckoutModal() {
  const open = useUIStore((s) => s.checkoutOpen)
  const setOpen = useUIStore((s) => s.setCheckoutOpen)
  const items = useCartStore((s) => s.items)
  const clear = useCartStore((s) => s.clear)

  const totalPrice = useCartStore((s) =>
    s.items.reduce((sum, i) => sum + i.price * i.qty, 0),
  )
  const totalSavings = useCartStore((s) =>
    s.items.reduce(
      (sum, i) => sum + (i.oldPrice ? (i.oldPrice - i.price) * i.qty : 0),
      0,
    ),
  )

  const [step, setStep] = React.useState<Step>(0)
  const [shipping, setShipping] = React.useState("standard")
  const [payment, setPayment] = React.useState("online")
  const [orderId, setOrderId] = React.useState("")

  const [form, setForm] = React.useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    province: "تهران",
    city: "",
    address: "",
    postalCode: "",
  })

  const user = useUserStore((s) => s.user)
  const isAuthenticated = useUserStore((s) => s.isAuthenticated)

  React.useEffect(() => {
    if (open && isAuthenticated && user) {
      const id = setTimeout(() => {
        const defaultAddr = user.addresses?.find((a) => a.isDefault) || user.addresses?.[0]
        setForm({
          firstName: user.name || "",
          lastName: user.family || "",
          phone: user.phone || "",
          email: user.email || "",
          province: defaultAddr ? "تهران" : "تهران",
          city: defaultAddr?.city || "",
          address: defaultAddr?.address || "",
          postalCode: defaultAddr?.postalCode || "",
        })
      }, 0)
      return () => clearTimeout(id)
    }
  }, [open, isAuthenticated, user])

  const isEligibleForFreeShipping =
    totalPrice >= 10_000_000 && (form.city === "تهران" || form.city === "کرج")
  const shippingCost = isEligibleForFreeShipping ? 0 : (shippingMethods.find((s) => s.id === shipping)?.price ?? 0)
  const grandTotal = totalPrice + shippingCost

  const handleClose = () => {
    setOpen(false)
    setTimeout(() => {
      setStep(0)
      setShipping("standard")
      setPayment("online")
      setOrderId("")
    }, 300)
  }

  const handleNext = () => {
    if (step === 0) {
      if (!form.firstName || !form.lastName || !form.phone || !form.address || !form.city) {
        toast.error("لطفاً تمام فیلدهای ضروری را پر کنید")
        return
      }
      if (!/^09\d{9}$/.test(form.phone)) {
        toast.error("شماره موبایل معتبر نیست (مثال: 09123456789)")
        return
      }
    }
    if (step < 3) {
      setStep((s) => (s + 1) as Step)
    }
  }

  const handlePrev = () => {
    if (step > 0)       setStep((s) => (s - 1) as Step)
  }

  const handleConfirm = async () => {
    try {
      const body = {
        customerName: `${form.firstName} ${form.lastName}`,
        customerPhone: form.phone,
        customerEmail: form.email || undefined,
        address: `${form.province}، ${form.city}، ${form.address}`,
        city: form.city,
        postalCode: form.postalCode || undefined,
         items: items.map((i) => ({
          productId: i.productId,
          name: i.name,
          price: i.price,
          qty: i.qty,
        })),
        subtotal: totalPrice,
        discount: totalSavings,
        shipping: shippingCost,
        total: grandTotal,
        paymentMethod: payment,
      }

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || "خطا در ثبت سفارش")
      }

      const data = await res.json()
      // eslint-disable-next-line react-hooks/purity
      const id = crypto.randomUUID?.() || `IO-${Date.now().toString().slice(-8)}`
      setOrderId(id)
      setStep(3)
      toast.success("سفارش شما با موفقیت ثبت شد!")
      clear()
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("orders-changed"))
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا در ثبت سفارش")
    }
  }

  const canProceedFromStep0 =
    form.firstName && form.lastName && form.phone && form.address && form.city

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent
        showCloseButton={false}
        className="top-[5%] max-w-3xl translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-3xl max-h-[90vh]"
      >
        <DialogHeader className="sr-only">
          <DialogTitle>تسویه حساب</DialogTitle>
          <DialogDescription>مراحل تکمیل سفارش</DialogDescription>
        </DialogHeader>

        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-border/60 bg-gradient-to-l from-violet-50 to-purple-50/40 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-primary/10 text-primary">
              <ShoppingCart className="size-5" />
            </span>
            <div>
              <h2 className="text-base font-bold">تسویه حساب</h2>
              <p className="text-xs text-muted-foreground">
                {items.length > 0
                  ? `${toPersianDigits(items.length)} محصول در سبد`
                  : "سبد خرید خالی است"}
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

        {/* Stepper */}
        <div className="border-b border-border/60 bg-card px-5 py-4">
          <div className="flex items-center justify-between">
            {steps.map((s, idx) => {
              const Icon = s.icon
              const isActive = step === idx
              const isDone = step > idx
              return (
                <React.Fragment key={s.id}>
                  <div className="flex flex-col items-center gap-1.5">
                    <div
                      className={cn(
                        "grid size-10 place-items-center rounded-full border-2 transition-all",
                        isDone && "border-primary bg-primary text-primary-foreground",
                        isActive && "border-primary bg-primary/10 text-primary scale-110",
                        !isActive && !isDone && "border-border bg-muted text-muted-foreground",
                      )}
                    >
                      {isDone ? <Check className="size-5" /> : <Icon className="size-5" />}
                    </div>
                    <span
                      className={cn(
                        "text-[10px] font-medium md:text-xs",
                        (isActive || isDone) ? "text-primary" : "text-muted-foreground",
                      )}
                    >
                      {s.label}
                    </span>
                  </div>
                  {idx < steps.length - 1 && (
                    <div
                      className={cn(
                        "mx-1 h-0.5 flex-1 rounded-full transition-colors",
                        step > idx ? "bg-primary" : "bg-border",
                      )}
                    />
                  )}
                </React.Fragment>
              )
            })}
          </div>
        </div>

        {/* Body */}
        <ScrollArea className="max-h-[50vh]">
          <div className="p-5">
            <AnimatePresence mode="wait">
              {/* STEP 0: Shipping info */}
              {step === 0 && (
                <motion.div
                  key="step-0"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  <h3 className="flex items-center gap-2 text-sm font-bold">
                    <User className="size-4 text-primary" />
                    اطلاعات تماس
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Field
                      icon={User}
                      label="نام"
                      value={form.firstName}
                      onChange={(v) => setForm({ ...form, firstName: v })}
                      placeholder="نام خود را وارد کنید"
                    />
                    <Field
                      icon={User}
                      label="نام خانوادگی"
                      value={form.lastName}
                      onChange={(v) => setForm({ ...form, lastName: v })}
                      placeholder="نام خانوادگی"
                    />
                    <Field
                      icon={Phone}
                      label="شماره موبایل"
                      value={form.phone}
                      onChange={(v) => setForm({ ...form, phone: v })}
                      placeholder="09123456789"
                      dir="ltr"
                    />
                    <Field
                      icon={Mail}
                      label="ایمیل (اختیاری)"
                      value={form.email}
                      onChange={(v) => setForm({ ...form, email: v })}
                      placeholder="email@example.com"
                      dir="ltr"
                    />
                  </div>

                  <Separator className="my-2" />

                  <h3 className="flex items-center gap-2 text-sm font-bold">
                    <MapPin className="size-4 text-primary" />
                    آدرس ارسال
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label className="text-xs">استان</Label>
                      <select
                        value={form.province}
                        onChange={(e) => setForm({ ...form, province: e.target.value })}
                        className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                      >
                        {provinces.map((p) => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                    </div>
                    <Field
                      icon={Home}
                      label="شهر"
                      value={form.city}
                      onChange={(v) => setForm({ ...form, city: v })}
                      placeholder="نام شهر"
                    />
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label className="text-xs">آدرس کامل</Label>
                      <Input
                        value={form.address}
                        onChange={(e) => setForm({ ...form, address: e.target.value })}
                        placeholder="خیابان، کوچه، پلاک، واحد"
                        className="h-11"
                      />
                    </div>
                    <Field
                      icon={MapPin}
                      label="کد پستی"
                      value={form.postalCode}
                      onChange={(v) => setForm({ ...form, postalCode: v })}
                      placeholder="کد پستی ۱۰ رقمی"
                      dir="ltr"
                    />
                  </div>

                  {/* shipping method */}
                  <Separator className="my-2" />
                  <div className="flex items-center justify-between">
                    <h3 className="flex items-center gap-2 text-sm font-bold">
                      <Truck className="size-4 text-primary" />
                      روش ارسال
                    </h3>
                    {isEligibleForFreeShipping && (
                      <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-[10px] font-bold text-violet-700">
                        ارسال رایگان برای خرید بالای ۱۰ میلیون
                      </span>
                    )}
                  </div>
                    <div className="space-y-2">
                      {shippingMethods.map((m) => (
                      <button
                        key={m.id}
                        onClick={() => setShipping(m.id)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-xl border-2 p-3 text-right transition-all",
                          shipping === m.id
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/40",
                        )}
                      >
                        <span
                          className={cn(
                            "grid size-10 place-items-center rounded-lg",
                            shipping === m.id ? "bg-primary text-primary-foreground" : "bg-muted",
                          )}
                        >
                          <Truck className="size-5" />
                        </span>
                        <div className="flex-1">
                          <p className="text-sm font-medium">{m.label}</p>
                          <p className="text-xs text-muted-foreground">{m.desc}</p>
                        </div>
                        <span className="text-sm font-bold">
                          {isEligibleForFreeShipping || m.price === 0 ? "رایگان" : formatPrice(m.price)}
                        </span>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* STEP 1: Payment method */}
              {step === 1 && (
                <motion.div
                  key="step-1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  <h3 className="flex items-center gap-2 text-sm font-bold">
                    <CreditCard className="size-4 text-primary" />
                    روش پرداخت را انتخاب کنید
                  </h3>
                   <div className="space-y-2">
                     {paymentMethods.map((m) => (
                      <button
                        key={m.id}
                        onClick={() => setPayment(m.id)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-xl border-2 p-4 text-right transition-all",
                          payment === m.id
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/40",
                        )}
                      >
                        <span
                          className={cn(
                            "grid size-11 place-items-center rounded-lg",
                            payment === m.id ? "bg-primary text-primary-foreground" : "bg-muted",
                          )}
                        >
                          <m.icon className="size-5" />
                        </span>
                        <div className="flex-1">
                          <p className="text-sm font-bold">{m.label}</p>
                          <p className="text-xs text-muted-foreground">{m.desc}</p>
                        </div>
                        <div
                          className={cn(
                            "grid size-5 place-items-center rounded-full border-2",
                            payment === m.id ? "border-primary bg-primary" : "border-border",
                          )}
                        >
                          {payment === m.id && <Check className="size-3 text-primary-foreground" />}
                        </div>
                      </button>
                    ))}
                  </div>

                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                    <p className="text-xs leading-relaxed text-amber-800">
                      🔒 تمامی تراکنش‌ها از طریق درگاه بانکی امن انجام می‌شود. اطلاعات کارت بانکی شما هرگز ذخیره نمی‌شود. برای سفارش‌های سازمانی پرداخت اقساطی نیز ارائه می‌گردد.
                    </p>
                  </div>
                </motion.div>
              )}

              {/* STEP 2: Order review */}
              {step === 2 && (
                <motion.div
                  key="step-2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  <h3 className="flex items-center gap-2 text-sm font-bold">
                    <Check className="size-4 text-primary" />
                    بررسی نهایی سفارش
                  </h3>

                  {/* shipping info summary */}
                  <div className="rounded-xl border border-border/60 bg-muted/30 p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-bold text-muted-foreground">آدرس ارسال</span>
                      <button
                        onClick={() => setStep(0)}
                        className="text-xs text-primary hover:underline"
                      >
                        ویرایش
                      </button>
                    </div>
                    <p className="text-sm">
                      {form.firstName} {form.lastName} — {form.phone}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {form.province}، {form.city}، {form.address}
                      {form.postalCode && ` — کد پستی: ${form.postalCode}`}
                    </p>
                  </div>

                  {/* items list */}
                  <div className="space-y-2">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 rounded-xl border border-border/40 p-3"
                      >
                        <div className="flex-1">
                          <p className="line-clamp-1 text-sm font-medium">{item.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {item.brand} • تعداد: {toPersianDigits(item.qty)}
                          </p>
                        </div>
                        <span className="text-sm font-bold">
                          {formatPrice(item.price * item.qty)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* totals */}
                  <div className="space-y-2 rounded-xl border border-border/60 bg-card p-4">
                    <Row label="جمع کالا" value={formatPrice(totalPrice)} />
                    {totalSavings > 0 && (
                      <Row
                        label="تخفیف"
                        value={`− ${formatPrice(totalSavings)}`}
                        className="text-violet-600"
                      />
                    )}
                    <Row
                      label="هزینه ارسال"
                      value={shippingCost === 0 ? "رایگان" : formatPrice(shippingCost)}
                    />
                    <Separator />
                    <Row
                      label="مبلغ قابل پرداخت"
                      value={formatPrice(grandTotal)}
                      bold
                    />
                  </div>
                </motion.div>
              )}

              {/* STEP 3: Confirmation */}
              {step === 3 && (
                <motion.div
                  key="step-3"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex flex-col items-center justify-center py-8 text-center"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                    className="mb-4 grid size-20 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-xl shadow-violet-500/30"
                  >
                    <CheckCircle2 className="size-11" />
                  </motion.div>
                  <h3 className="text-xl font-bold text-balance">سفارش شما ثبت شد!</h3>
                  <p className="mt-2 text-sm text-muted-foreground text-balance">
                    از خرید شما سپاسگزاریم. سفارش شما در حال پردازش است.
                  </p>

                  <div className="mt-5 w-full max-w-xs rounded-2xl border border-border/60 bg-muted/30 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">شماره سفارش</span>
                      <span dir="ltr" className="font-mono text-sm font-bold text-primary">
                        {orderId}
                      </span>
                    </div>
                    <Separator className="my-3" />
                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">روش ارسال</span>
                        <span className="font-medium">
                          {shippingMethods.find((s) => s.id === shipping)?.label}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">روش پرداخت</span>
                        <span className="font-medium">
                          {paymentMethods.find((p) => p.id === payment)?.label}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">تحویل تخمینی</span>
                        <span className="font-medium">
                          {shipping === "instant" ? "همان روز" : shipping === "express" ? "۱ تا ۳ روز کاری" : "۳ تا ۵ روز کاری"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="mt-4 text-xs text-muted-foreground">
                    جزئیات سفارش به شماره {form.phone} پیامک شد
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </ScrollArea>

        {/* Footer / Navigation */}
        {step < 3 && (
          <div className="flex items-center justify-between gap-3 border-t border-border/60 bg-card px-5 py-4">
            <div>
              <p className="text-xs text-muted-foreground">مبلغ قابل پرداخت</p>
              <p className="text-lg font-bold text-primary">
                {formatPrice(grandTotal)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {step > 0 && (
                <Button variant="outline" onClick={handlePrev} className="gap-1.5">
                  <ArrowRight className="size-4" />
                  مرحله قبل
                </Button>
              )}
              {step < 2 ? (
                <Button onClick={handleNext} disabled={step === 0 && !canProceedFromStep0} className="gap-1.5 shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/30">
                  مرحله بعد
                  <ArrowLeft className="size-4" />
                </Button>
              ) : (
                <Button onClick={handleConfirm} className="gap-1.5 shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/30">
                  <Check className="size-4" />
                  تأیید و ثبت سفارش
                </Button>
              )}
            </div>
          </div>
        )}
        {step === 3 && (
          <div className="border-t border-border/60 bg-card px-5 py-4">
            <Button onClick={handleClose} className="w-full gap-1.5">
              بازگشت به فروشگاه
              <ArrowLeft className="size-4" />
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

function Field({
  icon: Icon,
  label,
  value,
  onChange,
  placeholder,
  dir,
}: {
  icon: React.ElementType
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  dir?: "ltr" | "rtl"
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs">{label}</Label>
      <div className="relative">
        <Icon className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          dir={dir}
          className="h-11 pr-9"
        />
      </div>
    </div>
  )
}

function Row({
  label,
  value,
  bold,
  className,
}: {
  label: string
  value: string
  bold?: boolean
  className?: string
}) {
  return (
    <div className="flex items-center justify-between">
      <span className={cn("text-sm", bold ? "font-bold" : "text-muted-foreground")}>
        {label}
      </span>
      <span className={cn("text-sm", bold && "text-lg font-bold text-primary", className)}>
        {value}
      </span>
    </div>
  )
}
