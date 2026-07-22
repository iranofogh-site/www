"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import {
  Phone,
  ShieldCheck,
  Loader2,
  CheckCircle2,
  ArrowLeft,
  Eye,
  EyeOff,
  Lock,
  MessageSquare,
} from "lucide-react"
import { toast } from "sonner"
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
import { useUIStore } from "@/store/ui-store"
import { useUserStore } from "@/store/user-store"
import { toPersianDigits } from "@/lib/utils"

export function OtpLoginModal() {
  const router = useRouter()
  const otpLoginOpen = useUIStore((s) => s.otpLoginOpen)
  const setOtpLoginOpen = useUIStore((s) => s.setOtpLoginOpen)
  const { sendOtp, verifyOtp, loginWithPassword } = useUserStore.getState()

  const [identifier, setIdentifier] = useState("")
  const [code, setCode] = useState("")
  const [step, setStep] = useState<"phone" | "code">("phone")
  const [sending, setSending] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [otpRequested, setOtpRequested] = useState(false)
  const [otpCooldown, setOtpCooldown] = useState(0)
  const [password, setPassword] = useState("")
  const [showPass, setShowPass] = useState(false)
  const [hasPassword, setHasPassword] = useState(false)
  const [passwordChecked, setPasswordChecked] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [authError, setAuthError] = useState("")

  useEffect(() => {
    if (otpCooldown <= 0) return
    const timer = setInterval(() => {
      setOtpCooldown((c) => c - 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [otpCooldown])

  function handleClose() {
    setIdentifier("")
    setCode("")
    setStep("phone")
    setSending(false)
    setVerifying(false)
    setOtpLoginOpen(false)
    setPassword("")
    setShowPass(false)
    setHasPassword(false)
    setPasswordChecked(false)
    setSubmitting(false)
    setAuthError("")
  }

  function isValidInput() {
    return identifier.replace(/[^\d+]/g, "").length >= 10
  }

  function getIdentifierForApi() {
    return identifier.replace(/[^\d+]/g, "")
  }

  async function checkHasPassword() {
    const phone = getIdentifierForApi()
    if (phone.length < 10) return
    try {
      const res = await fetch(`/api/user/has-password?phone=${encodeURIComponent(phone)}`)
      const data = await res.json().catch(() => ({}))
      setHasPassword(!!data.hasPassword)
    } catch {
      setHasPassword(false)
    } finally {
      setPasswordChecked(true)
    }
  }

  async function handleSendOtp() {
    setSending(true)
    try {
      const result = await sendOtp(getIdentifierForApi(), "phone")
      if (result.success) {
        toast.success(result.message || "کد تایید ارسال شد")
        setOtpRequested(true)
        setOtpCooldown(120)
        setStep("code")
      } else {
        toast.error(result.message || "خطا در ارسال کد")
      }
    } catch {
      toast.error("خطا در ارسال کد")
    } finally {
      setSending(false)
    }
  }

  async function handleVerify() {
    if (code.length < 4) {
      toast.error("کد تایید را وارد کنید")
      return
    }
    setVerifying(true)
    try {
      const ok = await verifyOtp(getIdentifierForApi(), code, "phone")
      if (ok) {
        toast.success("ورود موفقیت‌آمیز بود")
        router.push("/user")
        handleClose()
      } else {
        toast.error("کد تایید اشتباه است")
      }
    } catch {
      toast.error("خطا در تایید")
    } finally {
      setVerifying(false)
    }
  }

  async function handlePasswordLogin(e: React.FormEvent) {
    e.preventDefault()
    setAuthError("")
    if (!identifier.trim() || !password) {
      toast.error("لطفاً همه فیلدها را پر کنید.")
      return
    }
    setSubmitting(true)
    try {
      const result = await loginWithPassword(getIdentifierForApi(), password)
      if (result.success) {
        toast.success("ورود موفقیت‌آمیز بود")
        router.push("/user")
        handleClose()
      } else {
        const msg = result.message || "خطا در ورود"
        setAuthError(msg)
        toast.error(msg)
      }
    } catch {
      const msg = "خطا در ارتباط با سرور"
      setAuthError(msg)
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={otpLoginOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent
        showCloseButton
        className="top-[8%] max-w-md gap-0 translate-y-0 overflow-hidden p-0 sm:max-w-md shadow-xl"
      >
        <DialogHeader className="sr-only">
          <DialogTitle>ورود / ثبت‌نام</DialogTitle>
          <DialogDescription>
            کد تایید برای شما ارسال می‌شود
          </DialogDescription>
        </DialogHeader>

        <div className="relative overflow-hidden bg-gradient-to-br from-violet-600 via-purple-700 to-indigo-800 px-6 py-6 text-white">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="relative z-10 text-center"
          >
            <div className="mx-auto mb-3 grid size-12 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/25 backdrop-blur-sm">
              <ShieldCheck className="size-6" />
            </div>
            <h2 className="text-lg font-extrabold">ورود / ثبت‌نام</h2>
            <p className="mt-1 text-xs text-white/80">
              کد تایید از طریق پیام‌رسان بله ارسال می‌شود
            </p>
          </motion.div>
          <div className="pointer-events-none absolute -right-10 -top-10 size-32 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -left-8 -bottom-10 size-28 rounded-full bg-amber-300/20 blur-2xl" />
        </div>

        <div className="px-5 pt-4">
          <p className="mt-2 text-center text-[10px] text-slate-400">
            کد تایید از طریق پیام‌رسان بله برای شماره تماس شما ارسال می‌شود
          </p>
        </div>

        <div className="p-5 pt-3">
          <AnimatePresence mode="wait">
            {step === "phone" ? (
              <motion.div
                key="phone-step"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <Label htmlFor="otp-id" className="text-xs font-medium text-slate-600">
                    شماره تماس
                  </Label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                    <Input
                      id="otp-id"
                      value={identifier}
                      onChange={(e) => { setIdentifier(e.target.value); setPasswordChecked(false) }}
                      placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                      className="h-11 pr-9 text-sm"
                      dir="ltr"
                      autoComplete="tel"
                      maxLength={13}
                      onBlur={checkHasPassword}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSendOtp()
                      }}
                    />
                  </div>
                </div>

                <Button
                  onClick={handleSendOtp}
                  disabled={sending || !isValidInput()}
                  className="w-full h-11 gap-2 bg-violet-600 text-white hover:bg-violet-700"
                >
                  {sending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <ShieldCheck className="size-4" />
                  )}
                  {sending ? "در حال ارسال..." : "ارسال کد تایید"}
                </Button>

                {passwordChecked && hasPassword && (
                  <Button
                    variant="outline"
                    onClick={() => setStep("code")}
                    className="w-full h-11 gap-2"
                  >
                    <Lock className="size-4" />
                    ورود با رمز عبور
                  </Button>
                )}

                <p className="flex items-center justify-center gap-1 text-center text-[10px] text-emerald-600">
                  <MessageSquare className="size-3" />
                  کد تایید از طریق پیام‌رسان بله ارسال می‌شود
                </p>

                <p className="text-center text-[10px] text-slate-400">
                  با ورود شما موافقت‌نامه قوانین استفاده از سایت هستید
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="code-step"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <button
                  type="button"
                  onClick={() => { setStep("phone"); setCode("") }}
                  className="flex items-center gap-1.5 text-xs text-slate-500 transition-colors hover:text-primary"
                >
                  <ArrowLeft size={14} />
                  تغییر شماره تماس
                </button>

                <div className="space-y-2">
                  <Label htmlFor="otp-code" className="text-xs font-medium text-slate-600">
                    کد تایید
                  </Label>
                  <div className="relative">
                    <ShieldCheck className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                    <Input
                      id="otp-code"
                      value={code}
                      onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 5))}
                      placeholder="____"
                      className="h-11 pr-9 text-center text-lg tracking-[0.5em] font-mono"
                      dir="ltr"
                      maxLength={5}
                      autoComplete="one-time-code"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleVerify()
                      }}
                    />
                  </div>
                  {otpCooldown > 0 && (
                    <p className="text-center text-[10px] text-slate-400">
                      ارسال مجدد در {toPersianDigits(otpCooldown)} ثانیه
                    </p>
                  )}
                </div>

                <Button
                  onClick={handleVerify}
                  disabled={verifying || code.length < 4}
                  className="w-full h-11 gap-2 bg-violet-600 text-white hover:bg-violet-700"
                >
                  {verifying ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="size-4" />
                  )}
                  {verifying ? "در حال تایید..." : "تایید و ورود"}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* فرم ورود با رمز (فقط اگر کاربر رمز داشته باشد) */}
          {step === "code" && passwordChecked && hasPassword && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 space-y-3 border-t border-slate-100 pt-4"
            >
              <p className="text-center text-xs font-medium text-slate-600">ورود با رمز عبور</p>
              <div className="space-y-1.5">
                <Label htmlFor="pass-password" className="text-xs font-medium text-slate-600">
                  رمز عبور
                </Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="pass-password"
                    type={showPass ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-11 pr-9 pl-9 text-sm"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    aria-label={showPass ? "پنهان کردن رمز" : "نمایش رمز"}
                    onClick={() => setShowPass((s) => !s)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-slate-600"
                  >
                    {showPass ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              {authError && (
                <p className="text-xs text-red-600">{authError}</p>
              )}

              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  onClick={() => setStep("phone")}
                  className="flex-1"
                >
                  بازگشت
                </Button>
                <Button
                  onClick={handlePasswordLogin}
                  disabled={submitting || !password}
                  className="flex-1 gap-2 bg-violet-600 text-white hover:bg-violet-700"
                >
                  {submitting ? <Loader2 className="size-4 animate-spin" /> : <Lock className="size-4" />}
                  ورود
                </Button>
              </div>

              <button
                type="button"
                onClick={() => { setStep("phone"); setCode(""); }}
                className="w-full text-center text-[10px] text-slate-400 hover:text-primary"
              >
                فراموشی رمز؟ دریافت کد از طریق بله
              </button>
            </motion.div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
