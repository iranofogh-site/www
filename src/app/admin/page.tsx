"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import dynamic from "next/dynamic"
import {
  ShoppingCart,
  FileText,
  LogOut,
  Lock,
  Menu,
  X,
  Store,
  Loader2,
  Upload,
  Users,
  Settings,
  BarChart3,
  Calculator,
  Sparkles,
  Database,
  TicketCheck,
  Palette,
  Shield,
  LayoutDashboard,
  FolderTree,
  Tag,
  Bot,
  Package,
  Percent,
  Megaphone,
  LayoutTemplate,
  HelpCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { ROLE_LABELS } from "@/lib/rbac"
import type { Role } from "@/lib/rbac"

// حذف خط بعد از اتمام عملیات import
const AdminDashboard = dynamic(() => import("@/components/admin/admin-dashboard").then(m => ({ default: m.AdminDashboard })), { ssr: false })
const AdminProducts = dynamic(() => import("@/components/admin/admin-products").then(m => ({ default: m.AdminProducts })), { ssr: false })
const AdminOrders = dynamic(() => import("@/components/admin/admin-orders").then(m => ({ default: m.AdminOrders })), { ssr: false })
const AdminDiscounts = dynamic(() => import("@/components/admin/admin-discounts").then(m => ({ default: m.AdminDiscounts })), { ssr: false })
const AdminUsers = dynamic(() => import("@/components/admin/admin-users").then(m => ({ default: m.AdminUsers })), { ssr: false })
const AdminShipping = dynamic(() => import("@/components/admin/admin-shipping").then(m => ({ default: m.AdminShipping })), { ssr: false })
const AdminPriceInquiry = dynamic(() => import("@/components/admin/admin-price-inquiry").then(m => ({ default: m.AdminPriceInquiry })), { ssr: false })
const AdminChatBot = dynamic(() => import("@/components/admin/admin-chatbot").then(m => ({ default: m.AdminChatBot })), { ssr: false })
const AdminAI = dynamic(() => import("@/components/admin/admin-ai").then(m => ({ default: m.AdminAI })), { ssr: false })
const AdminBackups = dynamic(() => import("@/components/admin/admin-backups").then(m => ({ default: m.AdminBackups })), { ssr: false })
const AdminInventory = dynamic(() => import("@/components/admin/admin-inventory").then(m => ({ default: m.AdminInventory })), { ssr: false })
const AdminCustomers = dynamic(() => import("@/components/admin/admin-customers").then(m => ({ default: m.AdminCustomers })), { ssr: false })
const AdminContactMessages = dynamic(() => import("@/components/admin/admin-contact-messages").then(m => ({ default: m.AdminContactMessages })), { ssr: false })
const AdminSliders = dynamic(() => import("@/components/admin/admin-sliders").then(m => ({ default: m.AdminSliders })), { ssr: false })
const AdminContent = dynamic(() => import("@/components/admin/admin-content").then(m => ({ default: m.AdminContent })), { ssr: false })
const AdminCategories = dynamic(() => import("@/components/admin/admin-categories").then(m => ({ default: m.AdminCategories })), { ssr: false })
const AdminComments = dynamic(() => import("@/components/admin/admin-comments").then(m => ({ default: m.AdminComments })), { ssr: false })
const AdminTickets = dynamic(() => import("@/components/admin/admin-tickets").then(m => ({ default: m.AdminTickets })), { ssr: false })
const AdminSettings = dynamic(() => import("@/components/admin/admin-settings"), { ssr: false })
const AdminReturns = dynamic(() => import("@/components/admin/admin-returns").then(m => ({ default: m.AdminReturns })), { ssr: false })
const AdminTheme = dynamic(() => import("@/components/admin/admin-theme").then(m => ({ default: m.AdminTheme })), { ssr: false })
const AdminAnalytics = dynamic(() => import("@/components/admin/admin-analytics").then(m => ({ default: m.AdminAnalytics })), { ssr: false })
const AdminCache = dynamic(() => import("@/components/admin/admin-cache").then(m => ({ default: m.AdminCache })), { ssr: false })
const AdminSecurity = dynamic(() => import("@/components/admin/admin-security").then(m => ({ default: m.AdminSecurity })), { ssr: false })
const AdminDatabase = dynamic(() => import("@/components/admin/admin-database").then(m => ({ default: m.AdminDatabase })), { ssr: false })
const AdminMonitoringDashboard = dynamic(() => import("@/components/admin/admin-monitoring-dashboard").then(m => ({ default: m.AdminMonitoringDashboard })), { ssr: false })
const AdminRedirects = dynamic(() => import("@/components/admin/admin-redirects").then(m => ({ default: m.AdminRedirects })), { ssr: false })
const AdminBrokenLinks = dynamic(() => import("@/components/admin/admin-broken-links").then(m => ({ default: m.AdminBrokenLinks })), { ssr: false })
const AdminSeasonal = dynamic(() => import("@/components/admin/admin-seasonal").then(m => ({ default: m.AdminSeasonal })), { ssr: false })
const AdminLoginHistory = dynamic(() => import("@/components/admin/admin-login-history").then(m => ({ default: m.AdminLoginHistory })), { ssr: false })
const AdminRetention = dynamic(() => import("@/components/admin/admin-retention").then(m => ({ default: m.AdminRetention })), { ssr: false })
const AdminBlog = dynamic(() => import("@/components/admin/admin-blog").then(m => ({ default: m.AdminBlog })), { ssr: false })
const AdminApiDocs = dynamic(() => import("@/components/admin/admin-api-docs").then(m => ({ default: m.AdminApiDocs })), { ssr: false })
const AdminSearchManagement = dynamic(() => import("@/components/admin/admin-search-management").then(m => ({ default: m.AdminSearchManagement })), { ssr: false })
const AdminBarcode = dynamic(() => import("@/components/admin/admin-barcode").then(m => ({ default: m.AdminBarcode })), { ssr: false })
const AdminSuppliers = dynamic(() => import("@/components/admin/admin-suppliers").then(m => ({ default: m.AdminSuppliers })), { ssr: false })
const AdminBulkOperations = dynamic(() => import("@/components/admin/admin-bulk-operations").then(m => ({ default: m.AdminBulkOperations })), { ssr: false })
const AdminFlashSales = dynamic(() => import("@/components/admin/admin-flash-sales").then(m => ({ default: m.AdminFlashSales })), { ssr: false })
const AdminReferrals = dynamic(() => import("@/components/admin/admin-referrals").then(m => ({ default: m.AdminReferrals })), { ssr: false })
const AdminDashboardAnalytics = dynamic(() => import("@/components/admin/admin-dashboard-analytics").then(m => ({ default: m.AdminDashboardAnalytics })), { ssr: false })
const AdminBundles = dynamic(() => import("@/components/admin/admin-bundles").then(m => ({ default: m.AdminBundles })), { ssr: false })
const AdminTax = dynamic(() => import("@/components/admin/admin-tax").then(m => ({ default: m.AdminTax })), { ssr: false })
const AdminHelp = dynamic(() => import("@/components/admin/admin-help").then(m => ({ default: m.AdminHelp })), { ssr: false })

interface TabConfigItem {
  id: string
  label: string
  icon: React.ComponentType<{ size?: number }>
  permission?: string
  children?: TabConfigItem[]
}

const CONSOLIDATED_TABS: TabConfigItem[] = [
  { id: "dashboard", label: "داشبورد", icon: LayoutDashboard },
  { id: "products", label: "محصولات", icon: Store, permission: "products.read" },
  { id: "orders", label: "سفارش‌ها", icon: ShoppingCart, permission: "orders.read" },
  { id: "customers", label: "مشتریان", icon: Users, permission: "users.read" },
  { id: "support", label: "پشتیبانی", icon: TicketCheck, permission: "orders.read" },
  { id: "discounts", label: "کدهای تخفیف", icon: Percent, permission: "discounts.read" },
  { id: "flash-sales", label: "تخفیف شگفت‌انگیز", icon: Sparkles, permission: "discounts.read" },
  { id: "blog", label: "وبلاگ", icon: FileText, permission: "content.write" },
  { id: "content", label: "محتوا", icon: LayoutTemplate, permission: "content.write" },
  { id: "categories", label: "دسته‌بندی‌ها", icon: FolderTree, permission: "products.read" },
  { id: "tags", label: "برچسب‌ها", icon: Tag, permission: "products.read" },
  { id: "inventory", label: "انبار", icon: Package, permission: "products.read" },
  { id: "marketing", label: "بازاریابی", icon: Megaphone, permission: "discounts.read" },
  { id: "ai", label: "دستیار هوشمند", icon: Bot, permission: "settings.read" },
  { id: "analytics", label: "گزارشات", icon: BarChart3, permission: "settings.read" },
  { id: "help", label: "راهنما", icon: HelpCircle, permission: "settings.read" },
  { id: "settings", label: "تنظیمات", icon: Settings, permission: "settings.read" },
  { id: "theme", label: "قالب و ظاهر", icon: Palette, permission: "settings.read" },
  { id: "security", label: "امنیت", icon: Shield, permission: "settings.read" },
  { id: "system", label: "سیستم", icon: Database, permission: "settings.read" },
  { id: "operations", label: "عملیات", icon: Upload, permission: "products.read" },
];

const SESSION_KEY = "iran-ofogh-session"
const USERNAME_PLACEHOLDER = "admin"
const PASSWORD_PLACEHOLDER = "admin123"

interface Session {
  id: string
  username: string
  role: Role
  name?: string
}

function getStoredSession(): Session | null {
  if (typeof window === "undefined") return null
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || "null")
  } catch {
    return null
  }
}

export default function AdminPage() {
  const [session, setSession] = useState<Session | null>(() => getStoredSession())
  const [showLogin, setShowLogin] = useState(() => !getStoredSession())
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [activeTab, setActiveTab] = useState<string>("dashboard")
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [seeding, setSeeding] = useState(false)
  const [supabaseAvailable, setSupabaseAvailable] = useState<boolean | null>(null)
  // expanded groups state removed in tab consolidation

  useEffect(() => {
    if (!session) return
    let cancelled = false
    fetch("/api/admin/health")
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setSupabaseAvailable(Boolean(data.supabase))
      })
      .catch((_err) => {
        if (!cancelled) setSupabaseAvailable(false)
      })
    return () => {
      cancelled = true
    }
  }, [session])

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    if (!username.trim() || !password.trim()) return
    setSubmitting(true)
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      })
      if (res.ok) {
        const data = await res.json()
        const sess: Session = {
          id: data.id || "1",
          username: data.username || username,
          role: data.role || "admin",
          name: data.name,
        }
        localStorage.setItem(SESSION_KEY, JSON.stringify(sess))
        setSession(sess)
        setShowLogin(false)
        setUsername("")
        setPassword("")
      } else {
        const data = await res.json()
        alert(data.error || "خطا در ورود")
      }
    } catch {
      alert("خطا در ارتباط با سرور")
    }
    setSubmitting(false)
  }

  function handleLogout() {
    localStorage.removeItem(SESSION_KEY)
    setSession(null)
    setShowLogin(true)
    setActiveTab("dashboard")
    setSidebarOpen(false)
  }

  async function handleSeed() {
    if (!window.confirm("آیا از بروزرسانی محصولات از فایل استاتیک به دیتابیس مطمئن هستید؟")) return
    setSeeding(true)
    try {
      const res = await fetch("/api/admin/seed", { method: "POST" })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      alert(data.message || "محصولات بروزرسانی شدند")
    } catch (e) {
      alert(e instanceof Error ? e.message : "خطا در بروزرسانی")
    } finally {
      setSeeding(false)
    }
  }

  // Auto-seed when products table is empty
  useEffect(() => {
    if (!session) return
    fetch("/api/admin/products?limit=1")
      .then((r) => r.json())
      .then((data) => {
        if (!data.products?.length) {
          handleSeed()
        }
      })
      .catch(() => { /* silent - auto-seed is best-effort */ })
  }, [session])

  if (showLogin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
        <Card className="w-full max-w-md border-slate-200 shadow-lg">
          <CardHeader className="space-y-3 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-md">
              <Lock size={24} />
            </div>
            <CardTitle className="text-xl text-slate-900">
              ورود به پنل مدیریت
            </CardTitle>
            <CardDescription className="text-slate-500">
              برای دسترسی به پنل مدیریت نام کاربری و رمز عبور را وارد کنید.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="username" className="text-sm text-slate-700">
                  نام کاربری
                </Label>
                <Input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={USERNAME_PLACEHOLDER}
                  autoComplete="username"
                  disabled={submitting}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="password" className="text-sm text-slate-700">
                  رمز عبور
                </Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={PASSWORD_PLACEHOLDER}
                  autoComplete="current-password"
                  disabled={submitting}
                />
              </div>
              <Button
                type="submit"
                disabled={submitting || !username.trim() || !password.trim()}
                className="bg-slate-900 text-white hover:bg-slate-800"
              >
                {submitting && <Loader2 size={16} className="animate-spin" />}
                ورود
              </Button>
              <div className="text-center">
                <Link
                  href="/"
                  className="text-xs text-slate-500 transition-colors hover:text-slate-900"
                >
                  بازگشت به فروشگاه ←
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    )
  }

  const activeTabLabel = CONSOLIDATED_TABS.find((tab) => tab.id === activeTab)?.label || "داشبورد"

  return (
    <div className="flex min-h-screen bg-slate-50" dir="rtl">
      <aside
        className={cn(
          "fixed inset-y-0 right-0 z-40 flex w-64 flex-col border-l border-slate-200 bg-white shadow-lg transition-transform duration-300 md:static md:translate-x-0 md:shadow-none",
          sidebarOpen ? "translate-x-0" : "translate-x-full md:translate-x-0",
        )}
      >
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
              <Store size={18} />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold text-slate-800">
                 ایران افق | Iran Ofogh
              </span>
              <span className="text-[10px] text-slate-400">
                {ROLE_LABELS[session!.role]}
              </span>
            </div>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="size-8 md:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="بستن منو"
          >
            <X size={16} />
          </Button>
        </div>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
          {CONSOLIDATED_TABS.map((tab) => {
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id)
                  setSidebarOpen(false)
                }}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition-colors",
                  active ? "bg-emerald-50 font-semibold text-emerald-700" : "text-slate-800 hover:bg-slate-50 hover:text-slate-900",
                )}
                title={tab.label}
              >
                <tab.icon size={18} />
                {tab.label}
              </button>
            )
          })}
        </nav>

        <div className="flex flex-col gap-2 border-t border-slate-100 p-3">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-800"
          >
            <Store size={14} />
            مشاهده فروشگاه
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-rose-500 transition-colors hover:bg-rose-50"
          >
            <LogOut size={14} />
            خروج از پنل
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/30 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <main className="flex h-screen flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur md:px-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="size-9 md:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-label="باز کردن منو"
            >
              <Menu size={18} />
            </Button>
            <h1 className="text-base font-bold text-slate-800">
              {activeTabLabel}
            </h1>
          </div>
          <div className="hidden items-center gap-2 text-xs text-slate-500 sm:flex">
            {supabaseAvailable === true && (
              <>
                <span className="size-2 rounded-full bg-emerald-500" />
                Supabase متصل
              </>
            )}
            {supabaseAvailable === false && (
              <>
                <span className="size-2 rounded-full bg-amber-500" />
                Supabase در دسترس نیست
              </>
            )}
            {supabaseAvailable === null && (
              <>
                <span className="size-2 rounded-full bg-slate-300" />
                در حال بررسی...
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleSeed}
              disabled={seeding}
              className="gap-1.5 text-xs"
            >
              {seeding && <Loader2 size={12} className="animate-spin" />}
              <Upload size={12} />
              {seeding ? "در حال بروزرسانی..." : "بروزرسانی دیتابیس"}
            </Button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          {activeTab === "dashboard" && <AdminDashboard />}
          {activeTab === "products" && (
            <div className="space-y-4">
              <AdminProducts />
              <AdminSeasonal />
              <AdminBarcode />
              <AdminBundles />
            </div>
          )}
          {activeTab === "orders" && (
            <div className="space-y-4">
              <AdminOrders />
              <div className="grid gap-4 md:grid-cols-2">
                <AdminReturns />
                <AdminShipping />
              </div>
              <AdminPriceInquiry />
            </div>
          )}
          {activeTab === "customers" && (
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <AdminUsers />
                <AdminCustomers />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <AdminLoginHistory />
                <AdminRetention />
              </div>
            </div>
          )}
          {activeTab === "support" && (
            <div className="space-y-4">
              <AdminTickets />
              <div className="grid gap-4 md:grid-cols-2">
                <AdminContactMessages />
                <AdminComments />
              </div>
            </div>
          )}
          {activeTab === "blog" && (
            <div className="space-y-4">
              <AdminBlog />
            </div>
          )}
          {activeTab === "content" && (
            <div className="space-y-4">
              <AdminContent />
            </div>
          )}
          {activeTab === "categories" && (
            <div className="space-y-4">
              <AdminCategories initialTab="categories" />
            </div>
          )}
          {activeTab === "tags" && (
            <div className="space-y-4">
              <AdminCategories initialTab="tags" />
            </div>
          )}
          {activeTab === "inventory" && (
            <div className="space-y-4">
              <AdminInventory />
            </div>
          )}
          {activeTab === "flash-sales" && (
            <div className="space-y-4">
              <AdminFlashSales />
            </div>
          )}
          {activeTab === "discounts" && (
            <div className="space-y-4">
              <AdminDiscounts />
            </div>
          )}
          {activeTab === "flash-sales" && (
            <div className="space-y-4">
              <AdminFlashSales />
            </div>
          )}
          {activeTab === "marketing" && (
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <AdminChatBot />
                <AdminReferrals />
              </div>
            </div>
          )}
          {activeTab === "ai" && (
            <div className="space-y-4">
              <AdminAI />
            </div>
          )}
          {activeTab === "tax" && (
            <div className="space-y-4">
              <AdminTax />
            </div>
          )}
          {activeTab === "analytics" && (
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <AdminAnalytics />
                <AdminDashboardAnalytics />
              </div>
              <AdminMonitoringDashboard />
            </div>
          )}
          {activeTab === "help" && <AdminHelp />}
          {activeTab === "settings" && (
            <div className="space-y-4">
              <AdminSettings />
              <div className="grid gap-4 md:grid-cols-2">
                <AdminRedirects />
                <AdminBrokenLinks />
              </div>
            </div>
          )}
          {activeTab === "theme" && (
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <AdminTheme />
                <AdminSliders />
              </div>
            </div>
          )}
          {activeTab === "security" && <AdminSecurity />}
          {activeTab === "system" && (
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <AdminBackups />
                <AdminDatabase />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <AdminCache />
                <AdminApiDocs />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <AdminSearchManagement />
              </div>
            </div>
          )}
          {activeTab === "operations" && (
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <AdminSuppliers />
                <AdminBulkOperations />
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}