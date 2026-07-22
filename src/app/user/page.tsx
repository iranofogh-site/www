"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  User,
  LogOut,
  MapPin,
  Bell,
  Clock,
  Heart,
  Eye,
  Plus,
  Trash2,
  Star,
  Check,
  Mail,
  Phone,
  Loader2,
  Package,
  ShoppingBag,
  Crown,
  MessageSquare,
  Tag,
  UserPlus,
  Award,
  Lock,
  Gift,
  Copy,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { useUserStore, DEFAULT_AVATARS, type UserProfile } from "@/store/user-store"
import { useWishlistStore } from "@/store/wishlist-store"
import { useRecentlyViewedStore } from "@/store/recently-viewed-store"
import { useNotificationStore } from "@/store/notification-store"
import { cn, toPersianDigits } from "@/lib/utils"
import type { Order } from "@/lib/types"
import { useUIStore } from "@/store/ui-store"

type TabId = "orders" | "profile" | "addresses" | "notifications" | "activity" | "tickets" | "discounts" | "referral" | "points"

const TABS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string; size?: number }> }[] = [
  { id: "orders", label: "پیگیری سفارش", icon: Package },
  { id: "profile", label: "پروفایل", icon: User },
  { id: "addresses", label: "آدرس‌ها", icon: MapPin },
  { id: "tickets", label: "تیکت پشتیبانی", icon: MessageSquare },
  { id: "discounts", label: "کد تخفیف", icon: Tag },
  { id: "referral", label: "معرفی و دعوت", icon: UserPlus },
  { id: "points", label: "امتیازات", icon: Award },
  { id: "notifications", label: "اعلان‌ها", icon: Bell },
  { id: "activity", label: "فعالیت", icon: Clock },
]

export default function UserAreaPage() {
  const router = useRouter()
  const { user, isAuthenticated, logout, updateProfile, addAddress, removeAddress, setDefaultAddress, updateNotifications } = useUserStore()
  const [mounted, setMounted] = useState(false)

  const setOtpLoginOpen = useUIStore((s) => s.setOtpLoginOpen)

  useEffect(() => {
    const id = setTimeout(() => setMounted(true), 0)
    return () => clearTimeout(id)
  }, [])
  const wishlist = useWishlistStore((s) => s.items)
  const recentlyViewed = useRecentlyViewedStore((s) => s.items)
  const notifications = useNotificationStore((s) => s.items)

  const [activeTab, setActiveTab] = useState<TabId>("profile")
  const [saving, setSaving] = useState(false)

  const [name, setName] = useState("")
  const [family, setFamily] = useState("")
  const [phone, setPhone] = useState("")
  const [email, setEmail] = useState("")
  const [newAddr, setNewAddr] = useState({ label: "", city: "", address: "", postalCode: "" })

  // Password management
  const [passStep, setPassStep] = useState<"menu" | "set" | "verify">("menu")
  const [passCode, setPassCode] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [passSending, setPassSending] = useState(false)
  const [passSaving, setPassSaving] = useState(false)
  const [selectedAvatar, setSelectedAvatar] = useState(user?.avatar || "")

  useEffect(() => {
    if (!mounted || !user) return
    if (user.addresses == null || user.notificationPrefs == null || user.savedSearches == null) {
      const safeUser = {
        ...user,
        addresses: user.addresses ?? [],
        notificationPrefs: user.notificationPrefs ?? {
          orderUpdates: true,
          priceDrops: true,
          newArrivals: false,
          newsletter: false,
          sms: true,
          email: false,
        },
        savedSearches: user.savedSearches ?? [],
      }
      useUserStore.setState({ user: safeUser })
    }
  }, [mounted, user])

  const handleLogout = () => {
    logout()
    toast.success("با موفقیت خارج شدید")
    router.replace("/")
  }

  async function handleSaveProfile() {
    setSaving(true)
    try {
      updateProfile({ name, family, phone, email, avatar: selectedAvatar || undefined })
      toast.success("پروفایل به‌روزرسانی شد")
    } catch {
      toast.error("خطا در ذخیره")
    } finally {
      setSaving(false)
    }
  }

  function handleAddAddress() {
    if (!newAddr.label || !newAddr.city || !newAddr.address) {
      toast.error("فیلدهای الزامی را پر کنید")
      return
    }
    addAddress({ ...newAddr, isDefault: (user?.addresses?.length ?? 0) === 0 })
    setNewAddr({ label: "", city: "", address: "", postalCode: "" })
    toast.success("آدرس اضافه شد")
  }

  function handleNotifChange(key: string, value: boolean) {
    updateNotifications({ [key]: value } as Record<string, boolean>)
  }

  const activityStats = useMemo(() => [
    { label: "علاقه‌مندی‌ها", value: wishlist.length, icon: Heart },
    { label: "بازدیدهای اخیر", value: recentlyViewed.length, icon: Eye },
    { label: "اعلان‌ها", value: notifications.filter((n) => !n.read).length, icon: Bell },
  ], [wishlist.length, recentlyViewed.length, notifications])

  const rankLevel = useMemo(() => {
    const r = user?.rank ?? 1
    if (r >= 5) return { label: "الماس", cls: "bg-gradient-to-r from-violet-500 via-purple-500 to-green-500 text-white shadow-md shadow-purple-500/30" }
    if (r >= 4) return { label: "طلایی", cls: "bg-gradient-to-r from-amber-500 to-yellow-400 text-white shadow-md shadow-amber-500/30" }
    if (r >= 3) return { label: "نقره‌ای", cls: "bg-gradient-to-r from-slate-400 to-slate-300 text-slate-800" }
    if (r >= 2) return { label: "برنز", cls: "bg-gradient-to-r from-orange-600 to-orange-400 text-white" }
    return { label: "تازه‌کار", cls: "bg-gradient-to-r from-slate-200 to-slate-300 text-slate-600" }
  }, [user?.rank])

  if (!mounted) return <div className="flex min-h-screen items-center justify-center"><Loader2 className="size-8 animate-spin text-primary" /></div>
  if (!isAuthenticated || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-background to-muted/20 px-4" dir="rtl">
        <div className="max-w-md text-center">
           <div className="mx-auto mb-6 grid size-20 place-items-center rounded-full bg-primary/10 text-primary">
             <User size={40} />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-800">ورود به حساب کاربری</h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-500">
            برای دسترسی به ناحیه کاربری، سفارش‌ها و امکانات اختصاصی لطفاً ابتدا وارد شوید یا ثبت‌نام کنید.
          </p>
           <Button onClick={() => setOtpLoginOpen(true)} className="mt-8 gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
             ورود / ثبت‌نام
           </Button>
          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500 shadow-sm">
            سوالی دارید؟ با ما تماس بگیرید
            <br />
            <a href="tel:02191300858" className="mt-1 inline-block font-semibold text-primary hover:underline" dir="ltr">
              ۰۲۱-۹۱۳۰۸۵۸
            </a>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20" dir="rtl">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header card */}
         <Card className="mb-6 overflow-hidden border-slate-200 shadow-sm">
           <CardContent className="pb-6">
             <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
               <div className="flex items-end gap-4">
                 {/* eslint-disable-next-line @next/next/no-img-element */}
                 <img
                   src={user.avatar || "/images/upt/avatar-1.jpg"}
                   alt={user.name || "کاربر"}
                   className="size-20 rounded-2xl border-4 border-white object-cover shadow-lg"
                 />
                <div>
                  <h1 className="text-xl font-bold text-slate-800">
                    {user.name && user.family ? `${user.name} ${user.family}` : "کاربر گرامی"}
                  </h1>
                  <p className="flex items-center gap-1.5 text-sm text-slate-500">
                    {user.phone ? <Phone size={14} /> : <Mail size={14} />}
                    {user.phone || user.email}
                  </p>
                  <div className="mt-1.5 inline-flex flex-row-reverse">
                    {user.points ? (
                      <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
                                  <Award size={11} />
                                  امتیازات: {toPersianDigits(user.points ?? 0)}
                      </span>
                    ) : null}
                    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold", rankLevel.cls)}>
                      <Crown size={11} />
                      {rankLevel.label}
                    </span>
                  </div>
                </div>
              </div>
            </div>

          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TabId)} dir="rtl" className="space-y-4">
          <TabsList dir="rtl" className="grid w-full grid-cols-3 gap-1 rounded-xl bg-muted p-1 sm:grid-cols-5 lg:grid-cols-9">
              {TABS.map((tab) => (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                title={tab.label}
                data-testid={`user-tab-${tab.id}`}
                className="flex items-center justify-center gap-1.5 rounded-lg px-1 text-[11px] font-medium text-slate-600 transition-colors data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm"
              >
                <tab.icon size={14} />
                <span className="hidden sm:inline">{tab.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {/* PROFILE */}
          <TabsContent value="profile" data-testid="user-panel-profile">
            <Card dir="rtl" className="gap-0 border-slate-200 shadow-sm">
              <CardHeader>
                 <CardTitle className="flex items-center gap-2 border-b border-slate-100 pb-3 pt-4 text-sm text-slate-700">
                   <User size={16} className="text-primary" />
                   اطلاعات شخصی
                 </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2" dir="rtl">
                <div className="sm:col-span-2 flex items-center gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={user.avatar || "/images/upt/avatar-1.jpg"}
                    alt={user.name || "کاربر"}
                    className="h-16 w-16 rounded-full border-2 border-primary/20 object-cover"
                    data-testid="user-avatar"
                  />
                  <div>
                    <p className="text-sm font-medium text-slate-700">{user.name || "کاربر عزیز"}</p>
                    <p className="text-xs text-slate-400">{user.phone || user.email}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">نام</Label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="نام" className="text-xs" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">نام خانوادگی</Label>
                  <Input value={family} onChange={(e) => setFamily(e.target.value)} placeholder="نام خانوادگی" className="text-xs" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">شماره تماس</Label>
                  <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="09123456789" dir="ltr" className="text-xs" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">ایمیل</Label>
                  <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@example.com" dir="ltr" className="text-xs" />
                </div>
                <div className="sm:col-span-2">
                  <Button size="sm" onClick={handleSaveProfile} disabled={saving} className="bg-primary text-primary-foreground hover:bg-primary/90">
                    {saving && <Star size={14} className="animate-spin ml-1" />}
                    ذخیره تغییرات
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Password management */}
            <PasswordSection
              hasPassword={!!user.hasPassword}
              phone={user.phone}
              onSetAvatar={(a) => { setSelectedAvatar(a); updateProfile({ avatar: a }) }}
            />
          </TabsContent>

          {/* ORDERS */}
          <TabsContent value="orders" data-testid="user-panel-orders">
            <OrdersTab phone={user.phone} />
          </TabsContent>

          {/* ADDRESSES */}
          <TabsContent value="addresses" data-testid="user-panel-addresses">
            <Card className="gap-0 border-slate-200 shadow-sm">
              <CardHeader>
                 <CardTitle className="flex items-center gap-2 border-b border-slate-100 pb-3 pt-4 text-sm text-slate-700">
                   <MapPin size={16} className="text-primary" />
                   آدرس‌های من
                 </CardTitle>
              </CardHeader>
               <CardContent className="space-y-4">
                 {(user.addresses?.length ?? 0) === 0 && (
                   <p className="text-center text-xs text-slate-400 py-8">آدرسی ثبت نشده</p>
                 )}
                  {(user.addresses ?? []).map((addr) => (
                  <div key={addr.id} className="flex items-start justify-between rounded-lg border border-slate-100 bg-slate-50/50 p-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-700">{addr.label}</span>
                        {addr.isDefault && <Badge variant="secondary" className="text-[10px]">پیش‌فرض</Badge>}
                      </div>
                      <p className="mt-1 text-xs text-slate-500">{addr.city} — {addr.address}</p>
                      <p className="text-[10px] text-slate-400">کدپستی: {addr.postalCode || "—"}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      {!addr.isDefault && (
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setDefaultAddress(addr.id)}>
                          <Check size={14} />
                        </Button>
                      )}
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-rose-500" onClick={() => { removeAddress(addr.id); toast.success("آدرس حذف شد") }}>
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </div>
                ))}

                <Separator />
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label className="text-xs">عنوان (خانه/محل کار)</Label>
                    <Input value={newAddr.label} onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })} className="text-xs" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">شهر</Label>
                    <Input value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} className="text-xs" />
                  </div>
                  <div className="sm:col-span-2 space-y-2">
                    <Label className="text-xs">آدرس کامل</Label>
                    <Textarea value={newAddr.address} onChange={(e) => setNewAddr({ ...newAddr, address: e.target.value })} rows={2} className="text-xs" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">کدپستی</Label>
                    <Input value={newAddr.postalCode} onChange={(e) => setNewAddr({ ...newAddr, postalCode: e.target.value })} dir="ltr" className="text-xs" />
                  </div>
                  <div className="flex items-end">
                    <Button size="sm" onClick={handleAddAddress} className="gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90">
                      <Plus size={14} />
                      افزودن آدرس
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* NOTIFICATIONS */}
          <TabsContent value="notifications" data-testid="user-panel-notifications">
            <Card className="gap-0 border-slate-200 shadow-sm">
              <CardHeader>
                 <CardTitle className="flex items-center gap-2 border-b border-slate-100 pb-3 pt-4 text-sm text-slate-700">
                   <Bell size={16} className="text-primary" />
                   تنظیمات اعلان
                 </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { key: "orderUpdates", label: "به‌روزرسانی سفارش‌ها", desc: "پیامک/اعلان برای تغییر وضعیت سفارش" },
                  { key: "priceDrops", label: "کاهش قیمت", desc: "اطلاع از کاهش قیمت محصولات مورد علاقه" },
                  { key: "newArrivals", label: "محصولات جدید", desc: "اعلان برای محصولات جدید در دسته مورد علاقه" },
                  { key: "newsletter", label: "خبرنامه هفتگی", desc: "دریافت ایمیل با تخفیف‌ها و مقالات" },
                  { key: "sms", label: "پیامک تبلیغاتی", desc: "دریافت پیشنهادات ویژه از طریق پیامک" },
                  { key: "email", label: "ایمیل", desc: "دریافت اطلاعیه‌ها از طریق ایمیل" },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/50 p-3">
                    <div>
                      <p className="text-sm font-medium text-slate-700">{item.label}</p>
                      <p className="text-[10px] text-slate-400">{item.desc}</p>
                    </div>
                    <Switch
                      checked={user.notificationPrefs?.[item.key as keyof typeof user.notificationPrefs] ?? false}
                      onCheckedChange={(v) => handleNotifChange(item.key, v)}
                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ACTIVITY */}
          <TabsContent value="activity" data-testid="user-panel-activity">
            <div className="grid gap-4 sm:grid-cols-2">
              <Card className="gap-0 border-slate-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 border-b border-slate-100 pb-3 pt-4 text-sm text-slate-700">
                    <Heart size={16} className="text-rose-500" />
                    علاقه‌مندی‌های اخیر
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {wishlist.length === 0 ? (
                    <p className="text-center text-xs text-slate-400 py-6">علاقه‌مندی‌ای ثبت نشده</p>
                  ) : (
                    <div className="space-y-2">
                      {wishlist.slice(0, 5).map((item) => (
                        <div key={item.productId} className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/50 p-2.5">
                          <div className="flex items-center gap-2">
                            <Heart size={14} className="text-rose-400" />
                            <span className="text-xs text-slate-700">{item.name}</span>
                          </div>
                          <span className="text-[10px] text-slate-400">{item.brand}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="gap-0 border-slate-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 border-b border-slate-100 pb-3 pt-4 text-sm text-slate-700">
                    <Eye size={16} className="text-blue-500" />
                    بازدیدهای اخیر
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {recentlyViewed.length === 0 ? (
                    <p className="text-center text-xs text-slate-400 py-6">محصولی دیده نشده</p>
                  ) : (
                    <div className="space-y-2">
                      {recentlyViewed.slice(0, 5).map((item) => (
                        <div key={item.productId} className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/50 p-2.5">
                          <div className="flex items-center gap-2">
                            <Eye size={14} className="text-blue-400" />
                            <span className="text-xs text-slate-700">{item.name}</span>
                          </div>
                          <span className="text-[10px] text-slate-400">{item.brand}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* TICKETS */}
          <TabsContent value="tickets" data-testid="user-panel-tickets">
            <TicketsTab phone={user.phone} />
          </TabsContent>

          {/* DISCOUNTS */}
          <TabsContent value="discounts" data-testid="user-panel-discounts">
            <DiscountsTab phone={user.phone} />
          </TabsContent>

          {/* REFERRAL */}
          <TabsContent value="referral" data-testid="user-panel-referral">
            <ReferralTab user={user} />
          </TabsContent>

          {/* POINTS */}
          <TabsContent value="points" data-testid="user-panel-points">
            <PointsTab points={user.points || 0} />
          </TabsContent>
        </Tabs>

        {/* Logout button (moved to bottom) */}
        <div className="mt-6 flex justify-center">
          <Button
            variant="outline"
            size="sm"
            className="gap-2 text-rose-600 hover:bg-rose-50"
            onClick={handleLogout}
          >
            <LogOut size={16} />
            خروج از حساب کاربری
          </Button>
        </div>
      </div>
    </div>
  )
}

function AvatarPicker({ value, onChange }: { value: string; onChange: (a: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {DEFAULT_AVATARS.map((avatar) => (
        <button
          key={avatar}
          type="button"
          onClick={() => onChange(avatar)}
          className={`size-12 overflow-hidden rounded-full border-2 transition-all ${
            value === avatar ? "border-primary ring-2 ring-primary/30" : "border-slate-200 hover:border-primary/50"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={avatar} alt="آواتار" className="size-full object-cover" />
        </button>
      ))}
    </div>
  )
}

function PasswordSection({ hasPassword, phone, onSetAvatar }: { hasPassword: boolean; phone: string; onSetAvatar: (a: string) => void }) {
  const [step, setStep] = useState<"menu" | "verify" | "set">("menu")
  const [code, setCode] = useState("")
  const [newPass, setNewPass] = useState("")
  const [confirmPass, setConfirmPass] = useState("")
  const [sending, setSending] = useState(false)
  const [saving, setSaving] = useState(false)
  const [cooldown, setCooldown] = useState(0)
  const { sendOtp, setPassword } = useUserStore.getState()

  useEffect(() => {
    if (cooldown <= 0) return
    const t = setInterval(() => setCooldown((c) => c - 1), 1000)
    return () => clearInterval(t)
  }, [cooldown])

  async function handleSendCode() {
    if (!phone) {
      toast.error("شماره تماس ثبت نشده")
      return
    }
    setSending(true)
    try {
      const res = await sendOtp(phone, "phone")
      if (res.success) {
        toast.success("کد تایید از طریق بله ارسال شد")
        setCooldown(120)
        setStep("verify")
      } else {
        toast.error(res.message || "خطا در ارسال کد")
      }
    } catch {
      toast.error("خطا در ارسال کد")
    } finally {
      setSending(false)
    }
  }

  async function handleVerifyAndSet() {
    if (code.length < 4) {
      toast.error("کد تایید را وارد کنید")
      return
    }
    if (newPass.length < 6) {
      toast.error("رمز عبور باید حداقل ۶ کاراکتر باشد")
      return
    }
    if (newPass !== confirmPass) {
      toast.error("تکرار رمز عبور مطابقت ندارد")
      return
    }
    setSaving(true)
    try {
      const res = await setPassword(phone, code, newPass)
      if (res.success) {
        toast.success(res.message || "رمز تنظیم شد")
        setStep("menu")
        setCode("")
        setNewPass("")
        setConfirmPass("")
      } else {
        toast.error(res.message || "خطا در تنظیم رمز")
      }
    } catch {
      toast.error("خطا در ارتباط با سرور")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card className="gap-0 border-slate-200 shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 border-b border-slate-100 pb-3 pt-4 text-sm text-slate-700">
          <Lock size={16} className="text-primary" />
          {hasPassword ? "تغییر رمز عبور" : "ایجاد رمز عبور"}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Avatar picker */}
        <div className="space-y-2">
          <Label className="text-xs">انتخاب تصویر پروفایل</Label>
          <AvatarPicker value={useUserStore.getState().user?.avatar || ""} onChange={onSetAvatar} />
        </div>

        <Separator />

        {step === "menu" && (
          <div className="space-y-3">
            <p className="text-xs text-slate-500">
              {hasPassword
                ? "برای تغییر رمز عبور، ابتدا شماره تماس خود را از طریق بله تایید کنید."
                : "برای ایجاد رمز عبور، ابتدا شماره تماس خود را از طریق بله تایید کنید."}
            </p>
            <Button onClick={handleSendCode} disabled={sending || !phone} size="sm" className="gap-2">
              {sending && <Loader2 className="size-4 animate-spin" />}
              <MessageSquare size={14} />
              دریافت کد تایید از بله
            </Button>
          </div>
        )}

        {step === "verify" && (
          <div className="space-y-3">
            <div className="space-y-2">
              <Label className="text-xs">کد تایید (بله)</Label>
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 5))}
                placeholder="____"
                className="text-center text-lg tracking-[0.5em] font-mono"
                dir="ltr"
                maxLength={5}
              />
              {cooldown > 0 && <p className="text-center text-[10px] text-slate-400">ارسال مجدد در {toPersianDigits(cooldown)} ثانیه</p>}
            </div>
            <div className="space-y-2">
              <Label className="text-xs">رمز عبور جدید</Label>
              <Input type="password" value={newPass} onChange={(e) => setNewPass(e.target.value)} placeholder="حداقل ۶ کاراکتر" className="text-xs" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs">تکرار رمز عبور</Label>
              <Input type="password" value={confirmPass} onChange={(e) => setConfirmPass(e.target.value)} placeholder="تکرار رمز عبور" className="text-xs" />
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => setStep("menu")}>بازگشت</Button>
              <Button onClick={handleVerifyAndSet} disabled={saving} size="sm" className="gap-2">
                {saving && <Loader2 className="size-4 animate-spin" />}
                تایید و تنظیم رمز
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function OrdersTab({ phone }: { phone: string }) {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchOrders() {
      try {
        const res = await fetch(`/api/user/orders?phone=${encodeURIComponent(phone)}`)
        if (res.ok) {
          const data = await res.json()
          setOrders(data.orders || [])
        }
      } catch { /* ignore */ } finally {
        setLoading(false)
      }
    }
    if (phone) fetchOrders()
  }, [phone])

  const statusBadge = (status: string) => {
    const map: Record<string, { label: string; cls: string }> = {
      pending: { label: "در انتظار بررسی", cls: "bg-amber-100 text-amber-700" },
      confirmed: { label: "تأیید شده", cls: "bg-blue-100 text-blue-700" },
      shipped: { label: "ارسال شده", cls: "bg-primary/10 text-primary" },
      delivered: { label: "تحویل شده", cls: "bg-green-100 text-green-700" },
      cancelled: { label: "لغو شده", cls: "bg-rose-100 text-rose-700" },
    }
    const m = map[status] || { label: status, cls: "bg-slate-100 text-slate-700" }
    return <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${m.cls}`}>{m.label}</span>
  }

  if (loading) {
    return (
      <Card className="gap-0 border-slate-200 shadow-sm">
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="size-6 animate-spin text-primary" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="gap-0 border-slate-200 shadow-sm">
      <CardHeader>
                 <CardTitle className="flex items-center gap-2 border-b border-slate-100 pb-3 pt-4 text-sm text-slate-700">
                   <Package size={16} className="text-primary" />
                   سفارش‌های من
                 </CardTitle>
      </CardHeader>
      <CardContent>
        {orders.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-12 text-center">
            <Package size={40} className="text-slate-300" />
            <p className="text-sm text-slate-500">هیچ سفارشی ثبت نشده</p>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <div key={order.id} className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                     <span className="font-mono text-xs font-bold text-primary" dir="ltr">{order.orderId}</span>
                    {statusBadge(order.status)}
                  </div>
                  <span className="text-xs text-slate-400">{toPersianDigits(new Date(order.createdAt).toLocaleDateString("fa-IR"))}</span>
                </div>
                <div className="mt-2 space-y-1">
                  {order.items.map((item, i) => (
                    <div key={i} className="flex items-center justify-between text-xs">
                      <span className="text-slate-700">{item.name} × {toPersianDigits(item.qty)}</span>
                      <span className="text-slate-500">{toPersianDigits((item.price * item.qty).toLocaleString())} تومان</span>
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2">
                  <span className="text-xs text-slate-500">{order.paymentMethod === "online" ? "پرداخت آنلاین" : "پرداخت در محل"}</span>
                  <span className="text-sm font-bold text-slate-800">{toPersianDigits(order.total.toLocaleString())} تومان</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function TicketsTab({ phone }: { phone: string }) {
  const [tickets, setTickets] = useState<{ id: string; subject: string; status: string; createdAt: string }[]>([])
  const [loading, setLoading] = useState(true)
  const [subject, setSubject] = useState("")
  const [message, setMessage] = useState("")
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    async function fetchTickets() {
      try {
        const res = await fetch(`/api/user/tickets?phone=${encodeURIComponent(phone)}`)
        if (res.ok) {
          const data = await res.json()
          setTickets(data.tickets || [])
        }
      } catch { /* ignore */ } finally {
        setLoading(false)
      }
    }
    if (phone) fetchTickets()
  }, [phone])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!subject.trim() || !message.trim()) {
      toast.error("لطفاً موضوع و متن تیکت را وارد کنید")
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch("/api/user/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, subject, message }),
      })
      const data = await res.json()
      if (res.ok && data.ticket) {
        setTickets((prev) => [data.ticket, ...prev])
        setSubject("")
        setMessage("")
        toast.success("تیکت ثبت شد")
      } else {
        toast.error(data.error || "خطا در ثبت تیکت")
      }
    } catch {
      toast.error("خطا در ارتباط با سرور")
    } finally {
      setSubmitting(false)
    }
  }

  const statusMap: Record<string, { label: string; cls: string }> = {
    open: { label: "باز", cls: "bg-emerald-100 text-emerald-700" },
    pending: { label: "در انتظار پاسخ", cls: "bg-amber-100 text-amber-700" },
    closed: { label: "بسته شده", cls: "bg-slate-100 text-slate-600" },
  }

  return (
    <Card className="gap-0 border-slate-200 shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 border-b border-slate-100 pb-3 pt-4 text-sm text-slate-700">
          <MessageSquare size={16} className="text-primary" />
          تیکت‌های پشتیبانی
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSubmit} className="space-y-3 rounded-xl border border-slate-100 bg-slate-50/50 p-4">
          <div className="space-y-2">
            <Label className="text-xs">موضوع</Label>
            <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="موضوع تیکت" className="text-xs" />
          </div>
          <div className="space-y-2">
            <Label className="text-xs">متن پیام</Label>
            <Textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="سوال یا مشکل خود را بنویسید" className="text-xs" rows={3} />
          </div>
          <Button type="submit" size="sm" disabled={submitting} className="gap-2">
            {submitting && <Loader2 className="size-4 animate-spin" />}
            ثبت تیکت
          </Button>
        </form>

        {loading ? (
          <div className="flex items-center justify-center py-8"><Loader2 className="size-6 animate-spin text-primary" /></div>
        ) : tickets.length === 0 ? (
          <p className="text-center text-sm text-slate-400 py-8">تیکتی ثبت نشده</p>
        ) : (
          <div className="space-y-3">
            {tickets.map((t) => (
              <div key={t.id} className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700">{t.subject}</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${statusMap[t.status]?.cls || "bg-slate-100 text-slate-600"}`}>
                    {statusMap[t.status]?.label || t.status}
                  </span>
                </div>
                <p className="mt-1 text-[10px] text-slate-400">{toPersianDigits(new Date(t.createdAt).toLocaleDateString("fa-IR"))}</p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function DiscountsTab({ phone }: { phone: string }) {
  const [coupons, setCoupons] = useState<{ code: string; percent: number; expiresAt: string; used: boolean }[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchCoupons() {
      try {
        const res = await fetch(`/api/user/coupons?phone=${encodeURIComponent(phone)}`)
        if (res.ok) {
          const data = await res.json()
          setCoupons(data.coupons || [])
        }
      } catch { /* ignore */ } finally {
        setLoading(false)
      }
    }
    if (phone) fetchCoupons()
  }, [phone])

  return (
    <Card className="gap-0 border-slate-200 shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 border-b border-slate-100 pb-3 pt-4 text-sm text-slate-700">
          <Tag size={16} className="text-primary" />
          کدهای تخفیف من
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-8"><Loader2 className="size-6 animate-spin text-primary" /></div>
        ) : coupons.length === 0 ? (
          <p className="text-center text-sm text-slate-400 py-8">کد تخفیفی ندارید</p>
        ) : (
          <div className="space-y-3">
            {coupons.map((c) => (
              <div key={c.code} className={`flex items-center justify-between rounded-xl border p-4 ${c.used ? "border-slate-100 bg-slate-50/30 opacity-60" : "border-primary/20 bg-primary/5"}`}>
                <div>
                  <p className="font-mono text-sm font-bold text-primary" dir="ltr">{c.code}</p>
                  <p className="text-[10px] text-slate-400">انقضا: {toPersianDigits(new Date(c.expiresAt).toLocaleDateString("fa-IR"))}</p>
                </div>
                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-700">
                  ٪{toPersianDigits(c.percent)}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function ReferralTab({ user }: { user: UserProfile }) {
  const referralLink = typeof window !== "undefined"
    ? `${window.location.origin}/?ref=${user.referralCode || user.id}`
    : `/?ref=${user.referralCode || user.id}`
  const [copied, setCopied] = useState(false)

  function copyLink() {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(referralLink).then(() => {
        setCopied(true)
        toast.success("لینک کپی شد")
        setTimeout(() => setCopied(false), 2000)
      })
    }
  }

  return (
    <Card className="gap-0 border-slate-200 shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 border-b border-slate-100 pb-3 pt-4 text-sm text-slate-700">
          <UserPlus size={16} className="text-primary" />
          لینک معرفی و پاداش دعوت
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 p-5 text-center">
          <Gift size={32} className="mx-auto mb-3 text-primary" />
          <p className="text-sm text-slate-600">دوستانتان را دعوت کنید و از هر خرید آن‌ها امتیاز بگیرید</p>
        </div>
        <div className="space-y-2">
          <Label className="text-xs">لینک اختصاصی شما</Label>
          <div className="flex items-center gap-2">
            <Input value={referralLink} readOnly dir="ltr" className="text-xs" />
            <Button size="sm" variant="outline" onClick={copyLink} className="gap-1 shrink-0">
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? "کپی شد" : "کپی"}
            </Button>
          </div>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/50 p-4">
          <div>
            <p className="text-xs text-slate-500">کد معرفی شما</p>
            <p className="font-mono text-sm font-bold text-primary" dir="ltr">{user.referralCode || user.id}</p>
          </div>
          <Award size={24} className="text-amber-500" />
        </div>
      </CardContent>
    </Card>
  )
}

function PointsTab({ points }: { points: number }) {
  const tiers = [
    { min: 0, label: "تازه‌کار", color: "from-slate-200 to-slate-300" },
    { min: 100, label: "برنز", color: "from-orange-600 to-orange-400" },
    { min: 500, label: "نقره‌ای", color: "from-slate-400 to-slate-300" },
    { min: 1000, label: "طلایی", color: "from-amber-500 to-yellow-400" },
    { min: 3000, label: "الماس", color: "from-violet-500 via-purple-500 to-green-500" },
  ]
  const currentTier = [...tiers].reverse().find((t) => points >= t.min) || tiers[0]
  const nextTier = tiers.find((t) => points < t.min)
  const progress = nextTier ? Math.min(100, Math.round((points / nextTier.min) * 100)) : 100

  return (
    <Card className="gap-0 border-slate-200 shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 border-b border-slate-100 pb-3 pt-4 text-sm text-slate-700">
          <Award size={16} className="text-primary" />
          امتیازات و رتبه
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center">
          <p className="text-3xl font-extrabold text-primary">{toPersianDigits(points)}</p>
          <p className="text-xs text-slate-500">امتیاز فعلی</p>
        </div>
        <div className="rounded-xl bg-gradient-to-r p-4 text-center text-white" style={{ background: "linear-gradient(to right, rgb(139 92 246), rgb(168 85 247))" }}>
          <p className="text-sm font-bold">{currentTier.label}</p>
        </div>
        {nextTier && (
          <div className="space-y-2">
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>{currentTier.label}</span>
              <span>{nextTier.label} ({toPersianDigits(nextTier.min)} امتیاز)</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progress}%` }} />
            </div>
            <p className="text-center text-[10px] text-slate-400">
              {toPersianDigits(nextTier.min - points)} امتیاز تا رسیدن به سطح بعدی
            </p>
          </div>
        )}
        <p className="text-center text-[10px] text-slate-400">
          با هر خرید، امتیاز دریافت می‌کنید و می‌توانید در خریدهای بعدی استفاده کنید
        </p>
      </CardContent>
    </Card>
  )
}
