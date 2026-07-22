"use client"

import { useState } from "react"
import { BookOpen, Copy, CheckCircle2, Search, ExternalLink } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface ApiEndpoint {
  method: string
  path: string
  description: string
  auth: string
  params?: string
}

const ENDPOINTS: ApiEndpoint[] = [
  // Products
  { method: "GET", path: "/api/products", description: "لیست محصولات", auth: "بدون احراز", params: "?category=X&limit=N" },
  { method: "GET", path: "/api/products/[id]", description: "جزئیات محصول", auth: "بدون احراز" },
  { method: "POST", path: "/api/products", description: "ایجاد محصول", auth: "ادمین" },
  // Auth
  { method: "POST", path: "/api/auth/login", description: "ورود کاربر", auth: "بدون احراز", params: "{ email, password }" },
  { method: "POST", path: "/api/auth/register", description: "ثبت‌نام", auth: "بدون احراز", params: "{ email, password, name }" },
  { method: "POST", path: "/api/auth/2fa/setup", description: "تنظیم 2FA", auth: "کاربر" },
  { method: "POST", path: "/api/auth/2fa/verify", description: "تأیید 2FA", auth: "کاربر" },
  // Orders
  { method: "GET", path: "/api/orders", description: "لیست سفارشات کاربر", auth: "کاربر" },
  { method: "POST", path: "/api/orders", description: "ثبت سفارش", auth: "کاربر" },
  // Cart
  { method: "GET", path: "/api/cart", description: "مشاهده سبد خرید", auth: "کاربر" },
  { method: "POST", path: "/api/cart", description: "افزودن به سبد", auth: "کاربر", params: "{ productId, qty }" },
  { method: "DELETE", path: "/api/cart/[id]", description: "حذف از سبد", auth: "کاربر" },
  // Wallet
  { method: "GET", path: "/api/wallet", description: "اطلاعات کیف پول", auth: "کاربر" },
  { method: "POST", path: "/api/wallet/pay", description: "پرداخت با کیف پول", auth: "کاربر", params: "{ orderId, amount }" },
  { method: "GET", path: "/api/wallet/points", description: "امتیازات", auth: "کاربر" },
  // Payments
  { method: "POST", path: "/api/payment/mellat", description: "پرداخت با ملت", auth: "کاربر", params: "{ orderId }" },
  { method: "POST", path: "/api/payment/saman", description: "پرداخت با سامان", auth: "کاربر", params: "{ orderId }" },
  { method: "POST", path: "/api/payment/pasargad", description: "پرداخت با پاسارگاد", auth: "کاربر", params: "{ orderId }" },
  // Other
  { method: "GET", path: "/api/blog", description: "لیست پست‌های وبلاگ", auth: "بدون احراز" },
  { method: "GET", path: "/api/search", description: "جستجو", auth: "بدون احراز", params: "?q=X" },
  { method: "GET", path: "/api/coupon/validate", description: "اعتبارسنجی کد تخفیف", auth: "کاربر", params: "?code=X" },
  { method: "POST", path: "/api/checkout", description: "تسویه حساب", auth: "کاربر" },
  { method: "POST", path: "/api/contact", description: "ارسال پیام", auth: "بدون احراز", params: "{ name, email, message }" },
  // GraphQL
  { method: "POST", path: "/api/graphql", description: "GraphQL Endpoint", auth: "متفاوت" },
  // WebSocket
  { method: "WS", path: "/ws", description: "اتصال WebSocket", auth: "کاربر" },
]

const METHOD_COLORS: Record<string, string> = {
  GET: "bg-emerald-100 text-emerald-700",
  POST: "bg-blue-100 text-blue-700",
  PUT: "bg-amber-100 text-amber-700",
  DELETE: "bg-rose-100 text-rose-700",
  WS: "bg-violet-100 text-violet-700",
}

export function AdminApiDocs() {
  const [search, setSearch] = useState("")
  const [copied, setCopied] = useState("")

  const filtered = ENDPOINTS.filter((e) =>
    e.path.toLowerCase().includes(search.toLowerCase()) || e.description.includes(search)
  )

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text)
    setCopied(text)
    setTimeout(() => setCopied(""), 2000)
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm"><BookOpen size={16} />مستندات API</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <div className="relative">
              <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input placeholder="جستجوی API..." value={search} onChange={(e) => setSearch(e.target.value)} className="pr-9 text-sm" />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead><tr className="border-b text-slate-500">
                <th className="p-2 text-right">Method</th>
                <th className="p-2 text-right">مسیر</th>
                <th className="p-2 text-right">توضیح</th>
                <th className="p-2 text-center">احراز</th>
                <th className="p-2 text-center">کپی</th>
              </tr></thead>
              <tbody>
                {filtered.map((ep) => (
                  <tr key={ep.path} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="p-2">
                      <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${METHOD_COLORS[ep.method] || "bg-slate-100"}`}>
                        {ep.method}
                      </span>
                    </td>
                    <td className="p-2">
                      <code className="text-[11px] text-violet-700">{ep.path}</code>
                      {ep.params && <div className="text-[9px] text-slate-400">{ep.params}</div>}
                    </td>
                    <td className="p-2 text-slate-600">{ep.description}</td>
                    <td className="p-2 text-center">
                      <span className="text-[10px] text-slate-500">{ep.auth}</span>
                    </td>
                    <td className="p-2 text-center">
                      <button onClick={() => copyToClipboard(ep.path)} className="rounded p-1 text-slate-400 hover:bg-violet-50 hover:text-violet-600">
                        {copied === ep.path ? <CheckCircle2 size={12} className="text-emerald-500" /> : <Copy size={12} />}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
