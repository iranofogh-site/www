"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Users, Search, ShoppingCart, Ban, CheckCircle, Loader2, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Card,
  CardContent,
} from "@/components/ui/card"
import { toPersianDigits, formatPrice } from "@/lib/utils"

interface CustomerOrder {
  id: string
  total: number
  status: string
  createdAt: string
  items: number
}

interface Customer {
  id: string
  name: string
  family: string
  phone: string
  email: string
  totalOrders: number
  totalSpent: number
  createdAt: string
  isBanned: boolean
}

export function AdminCustomers() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [customerOrders, setCustomerOrders] = useState<CustomerOrder[]>([])
  const [loadingOrders, setLoadingOrders] = useState(false)

  async function fetchCustomers() {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/users")
      if (res.ok) {
        const data = await res.json()
        const mapped: Customer[] = (data.users || []).map((u: Record<string, unknown>) => ({
          id: u.id,
          name: u.name || "",
          family: u.family || "",
          phone: u.phone || "",
          email: u.email || "",
          totalOrders: u.totalOrders || 0,
          totalSpent: u.totalSpent || 0,
          createdAt: u.createdAt || new Date().toISOString(),
          isBanned: Array.isArray(u.addresses) && u.addresses.some((a: Record<string, unknown>) => a.isBanned) || false,
        }))
        setCustomers(mapped)
      } else {
        toast.error("خطا در دریافت مشتریان")
      }
    } catch {
      toast.error("خطا در ارتباط با سرور")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const id = setTimeout(() => fetchCustomers(), 0)
    return () => clearTimeout(id)
  }, [])

  async function viewOrders(customer: Customer) {
    setSelectedCustomer(customer)
    setLoadingOrders(true)
    try {
      const res = await fetch(`/api/admin/orders?customerId=${customer.id}&limit=50`)
      if (res.ok) {
        const data = await res.json()
        const orders: CustomerOrder[] = (data.orders || []).map((o: Record<string, unknown>) => ({
          id: o.id,
          total: o.total || 0,
          status: o.status || "pending",
          createdAt: o.createdAt || new Date().toISOString(),
          items: Array.isArray(o.items) ? o.items.length : 0,
        }))
        setCustomerOrders(orders)
      } else {
        setCustomerOrders([])
      }
    } catch {
      toast.error("خطا در دریافت سفارشات")
    } finally {
      setLoadingOrders(false)
    }
  }

  async function toggleBan(customer: Customer) {
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: customer.id, action: "ban", banned: !customer.isBanned }),
      })
      if (res.ok) {
        toast.success(customer.isBanned ? "مسدودیت کاربر لغو شد" : "کاربر مسدود شد")
        fetchCustomers()
      } else {
        toast.error("خطا در تغییر وضعیت")
      }
    } catch {
      toast.error("خطا در ارتباط با سرور")
    }
  }

  const filtered = customers.filter((c) =>
    [c.name, c.family, c.phone, c.email].some((f) => f?.includes(search)),
  )

  const statusBadge = (status: string) => {
    const variants: Record<string, string> = {
      pending: "bg-amber-100 text-amber-700",
      processing: "bg-blue-100 text-blue-700",
      shipped: "bg-violet-100 text-violet-700",
      delivered: "bg-green-100 text-green-700",
      cancelled: "bg-red-100 text-red-700",
    }
    const labels: Record<string, string> = {
      pending: "در انتظار",
      processing: "در حال پردازش",
      shipped: "ارسال شده",
      delivered: "تحویل شده",
      cancelled: "لغو شده",
    }
    return (
      <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${variants[status] || "bg-slate-100 text-slate-700"}`}>
        {labels[status] || status}
      </span>
    )
  }

  if (selectedCustomer) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => setSelectedCustomer(null)}>
            <ArrowLeft className="size-4 ml-1" />
            بازگشت
          </Button>
          <h2 className="text-sm font-semibold text-slate-700">
            سفارش‌های {selectedCustomer.name} {selectedCustomer.family}
          </h2>
        </div>

        {/* Customer info card */}
        <Card className="border-slate-200">
          <CardContent className="grid grid-cols-2 gap-4 p-4 text-sm md:grid-cols-4">
            <div>
              <p className="text-xs text-slate-500">تلفن</p>
              <p className="font-medium" dir="ltr">{selectedCustomer.phone}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">ایمیل</p>
              <p className="font-medium">{selectedCustomer.email || "—"}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">تعداد سفارش</p>
              <p className="font-medium">{toPersianDigits(selectedCustomer.totalOrders)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">مجموع خرید</p>
              <p className="font-medium">{formatPrice(selectedCustomer.totalSpent)}</p>
            </div>
          </CardContent>
        </Card>

        {/* Orders list */}
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/80">
                  <TableHead>کد سفارش</TableHead>
                  <TableHead>تعداد کالا</TableHead>
                  <TableHead>مبلغ</TableHead>
                  <TableHead>وضعیت</TableHead>
                  <TableHead>تاریخ</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingOrders ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-8 text-center text-sm text-slate-500">
                      <Loader2 className="mx-auto size-5 animate-spin" />
                    </TableCell>
                  </TableRow>
                ) : customerOrders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-8 text-center text-sm text-slate-500">
                      هیچ سفارشی یافت نشد
                    </TableCell>
                  </TableRow>
                ) : (
                  customerOrders.map((order) => (
                    <TableRow key={order.id} className="text-sm">
                      <TableCell className="font-mono text-xs">{order.id.slice(0, 8)}...</TableCell>
                      <TableCell>{toPersianDigits(order.items)}</TableCell>
                      <TableCell className="font-semibold">{formatPrice(order.total)}</TableCell>
                      <TableCell>{statusBadge(order.status)}</TableCell>
                      <TableCell className="text-xs text-slate-500">
                        {new Date(order.createdAt).toLocaleDateString("fa-IR")}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <Users size={16} className="text-violet-600" />
          مدیریت مشتریان
        </h2>
        <div className="relative">
          <Search className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="جستجوی مشتری..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9 w-56 pr-9 text-xs"
          />
        </div>
      </div>

      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50/80">
                <TableHead>نام</TableHead>
                <TableHead>تلفن</TableHead>
                <TableHead className="hidden md:table-cell">ایمیل</TableHead>
                <TableHead className="text-center">سفارش‌ها</TableHead>
                <TableHead className="text-center">مجموع خرید</TableHead>
                <TableHead className="text-center">وضعیت</TableHead>
                <TableHead className="text-center">عملیات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-8 text-center text-sm text-slate-500">
                    در حال بارگذاری...
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-8 text-center text-sm text-slate-500">
                    مشتری‌ای یافت نشد
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((customer) => (
                  <TableRow key={customer.id} className="text-sm">
                    <TableCell className="font-medium">
                      {customer.name} {customer.family}
                    </TableCell>
                    <TableCell dir="ltr" className="text-xs">{customer.phone}</TableCell>
                    <TableCell className="hidden text-xs text-slate-500 md:table-cell">
                      {customer.email || "—"}
                    </TableCell>
                    <TableCell className="text-center">{toPersianDigits(customer.totalOrders)}</TableCell>
                    <TableCell className="text-center font-semibold">
                      {formatPrice(customer.totalSpent)}
                    </TableCell>
                    <TableCell className="text-center">
                      {customer.isBanned ? (
                        <Badge variant="destructive" className="text-xs">مسدود</Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-green-100 text-green-700 text-xs">فعال</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Button variant="ghost" size="icon" className="size-8" onClick={() => viewOrders(customer)} title="مشاهده سفارشات">
                          <ShoppingCart className="size-4 text-blue-600" />
                        </Button>
                        <Button variant="ghost" size="icon" className="size-8" onClick={() => toggleBan(customer)} title={customer.isBanned ? "رفع مسدودیت" : "مسدود کردن"}>
                          {customer.isBanned ? (
                            <CheckCircle className="size-4 text-green-600" />
                          ) : (
                            <Ban className="size-4 text-red-500" />
                          )}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
