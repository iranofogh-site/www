"use client"

import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import {
  Search,
  Eye,
  Loader2,
  ShoppingCart,
  Phone,
  MapPin,
  Mail,
  Package,
  StickyNote,
  FileText,
  FileCheck,
  Printer,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { companyInfo } from "@/data/site-data"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { formatPrice, toPersianDigits } from "@/lib/utils"
import type { AdminOrder } from "@/lib/admin-types"
import {
  ORDER_STATUS_LABEL,
  ORDER_STATUS_VARIANT,
} from "@/lib/admin-types"

const STATUS_OPTIONS = [
  { value: "pending", label: "در انتظار" },
  { value: "confirmed", label: "تأیید شده" },
  { value: "shipped", label: "ارسال شده" },
  { value: "delivered", label: "تحویل شده" },
  { value: "cancelled", label: "لغو شده" },
]

export function AdminOrders() {
  const [orders, setOrders] = useState<AdminOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [updatingStatus, setUpdatingStatus] = useState(false)

  async function load() {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/orders")
      const data = await res.json()
      setOrders(data.orders ?? [])
    } catch {
      toast.error("خطا در دریافت سفارش‌ها")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const id = setTimeout(() => load(), 0)
    const handler = () => load()
    if (typeof window !== "undefined") {
      window.addEventListener("orders-changed", handler as EventListener)
    }
    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("orders-changed", handler as EventListener)
      }
    }
  }, [])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return orders.filter((o) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false
      if (!q) return true
      return (
        o.orderId.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q)
      )
    })
  }, [orders, search, statusFilter])

  const selected = orders.find((o) => o.id === selectedId) ?? null

  async function updateStatus(orderId: string, status: string) {
    setUpdatingStatus(true)
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => null)
        throw new Error(err?.error ?? "خطا در به‌روزرسانی وضعیت")
      }
      const data = await res.json()
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? data.order : o)),
      )
      toast.success("وضعیت سفارش به‌روزرسانی شد")
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "خطا در به‌روزرسانی")
    } finally {
      setUpdatingStatus(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            size={16}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجو بر اساس کد سفارش، نام یا تلفن..."
            className="pr-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="همه وضعیت‌ها" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">همه وضعیت‌ها</SelectItem>
            {STATUS_OPTIONS.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <Card className="overflow-hidden border-slate-200 shadow-sm">
        <CardHeader className="border-b bg-slate-50/60 py-3">
          <CardTitle className="flex items-center justify-between text-sm text-slate-700">
            <span className="flex items-center gap-2">
              <ShoppingCart size={16} className="text-violet-600" />
              سفارش‌ها
            </span>
            <span className="text-xs text-slate-500">
              {toPersianDigits(filtered.length)} مورد
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="max-h-[60vh] overflow-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/80 hover:bg-slate-50/80">
                  <TableHead>کد سفارش</TableHead>
                  <TableHead>مشتری</TableHead>
                  <TableHead className="hidden md:table-cell">تلفن</TableHead>
                  <TableHead className="text-right">مبلغ</TableHead>
                  <TableHead className="text-center">وضعیت</TableHead>
                  <TableHead className="hidden sm:table-cell">تاریخ</TableHead>
                  <TableHead className="text-center">عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={7}>
                        <Skeleton className="h-10 w-full" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="py-10 text-center text-sm text-slate-500"
                    >
                      سفارشی یافت نشد.
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((o) => (
                    <TableRow key={o.id} className="text-sm">
                      <TableCell>
                        <span
                          className="font-mono text-xs text-violet-700"
                          dir="ltr"
                        >
                          {o.orderId}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-0.5">
                          <span className="font-medium text-slate-800">
                            {o.customerName}
                          </span>
                          <span className="text-xs text-slate-400">
                            {o.city}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="hidden text-slate-600 md:table-cell">
                        <span dir="ltr">{toPersianDigits(o.customerPhone)}</span>
                      </TableCell>
                      <TableCell className="text-right font-semibold text-slate-800">
                        {formatPrice(o.total)}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          variant={
                            ORDER_STATUS_VARIANT[o.status] ?? "secondary"
                          }
                          className="text-[10px]"
                        >
                          {ORDER_STATUS_LABEL[o.status] ?? o.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden text-xs text-slate-500 sm:table-cell">
                        {toPersianDigits(
                          new Date(o.createdAt).toLocaleDateString("fa-IR"),
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8 text-slate-500 hover:text-violet-600"
                          onClick={() => setSelectedId(o.id)}
                          aria-label="مشاهده"
                        >
                          <Eye size={16} />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Order detail dialog */}
      <Dialog
        open={Boolean(selectedId)}
        onOpenChange={(o) => !o && setSelectedId(null)}
      >
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          {selected ? (
            <>
              <DialogHeader>
                <DialogTitle className="flex flex-wrap items-center gap-2 text-violet-800">
                  <span>جزئیات سفارش</span>
                  <span
                    className="font-mono text-xs text-slate-500"
                    dir="ltr"
                  >
                    {selected.orderId}
                  </span>
                </DialogTitle>
              </DialogHeader>

              <div className="flex flex-col gap-4 py-2">
                {/* Status update row */}
                <div className="flex flex-col gap-2 rounded-lg border border-violet-100 bg-violet-50/40 p-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-600">وضعیت فعلی:</span>
                    <Badge
                      variant={
                        ORDER_STATUS_VARIANT[selected.status] ?? "secondary"
                      }
                    >
                      {ORDER_STATUS_LABEL[selected.status] ?? selected.status}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Select
                      value={selected.status}
                      onValueChange={(v) => updateStatus(selected.id, v)}
                      disabled={updatingStatus}
                    >
                      <SelectTrigger className="h-8 w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUS_OPTIONS.map((s) => (
                          <SelectItem key={s.value} value={s.value}>
                            {s.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {updatingStatus && (
                      <Loader2 size={14} className="animate-spin text-slate-400" />
                    )}
                  </div>
                </div>

                {/* Customer info */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <InfoRow icon={Package} label="مشتری" value={selected.customerName} />
                  <InfoRow
                    icon={Phone}
                    label="تلفن"
                    value={toPersianDigits(selected.customerPhone)}
                    ltr
                  />
                  {selected.customerEmail && (
                    <InfoRow
                      icon={Mail}
                      label="ایمیل"
                      value={selected.customerEmail}
                      ltr
                    />
                  )}
                  <InfoRow
                    icon={MapPin}
                    label="شهر"
                    value={selected.city}
                  />
                  <InfoRow
                    icon={MapPin}
                    label="آدرس"
                    value={selected.address}
                    full
                  />
                  {selected.postalCode && (
                    <InfoRow
                      icon={MapPin}
                      label="کد پستی"
                      value={toPersianDigits(selected.postalCode)}
                      ltr
                    />
                  )}
                  {selected.notes && (
                    <InfoRow
                      icon={StickyNote}
                      label="یادداشت"
                      value={selected.notes}
                      full
                    />
                  )}
                </div>

                <Separator />

                {/* Items */}
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-semibold text-slate-600">
                    اقلام سفارش
                  </span>
                  <div className="overflow-hidden rounded-lg border border-slate-100">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-slate-50/80 hover:bg-slate-50/80">
                          <TableHead>محصول</TableHead>
                          <TableHead className="text-center">تعداد</TableHead>
                          <TableHead className="text-right">قیمت واحد</TableHead>
                          <TableHead className="text-right">مجموع</TableHead>
                        </TableRow>
                      </TableHeader>
                       <TableBody>
                         {selected.items.map((it) => (
                          <TableRow key={it.id} className="text-sm">
                            <TableCell className="font-medium text-slate-700">
                              {it.name}
                            </TableCell>
                            <TableCell className="text-center">
                              {toPersianDigits(it.qty)}
                            </TableCell>
                            <TableCell className="text-right text-slate-600">
                              {formatPrice(it.price)}
                            </TableCell>
                            <TableCell className="text-right font-semibold text-slate-800">
                              {formatPrice(it.price * it.qty)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>

                {/* Totals */}
                <div className="flex flex-col gap-1.5 rounded-lg bg-slate-50 p-3 text-sm">
                  <TotalRow label="جمع کل" value={formatPrice(selected.subtotal)} />
                  {selected.discount > 0 && (
                    <TotalRow
                      label="تخفیف"
                      value={`- ${formatPrice(selected.discount)}`}
                      tone="violet"
                    />
                  )}
                  {selected.shipping > 0 && (
                    <TotalRow
                      label="هزینه ارسال"
                      value={formatPrice(selected.shipping)}
                    />
                  )}
                  <Separator className="my-1" />
                  <TotalRow
                    label="مبلغ نهایی"
                    value={formatPrice(selected.total)}
                    bold
                  />
                  <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                    <span>روش پرداخت:</span>
                    <span>
                      {selected.paymentMethod === "online"
                        ? "آنلاین"
                        : "پرداخت در محل"}
                    </span>
                  </div>
                </div>

                {/* Invoice actions */}
                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.print()}
                    className="gap-1.5"
                  >
                    <Printer size={14} />
                    چاپ فاکتور
                  </Button>
                  <Button
                    size="sm"
                    className="gap-1.5 bg-violet-600 text-white hover:bg-violet-700"
                    onClick={() => {
                      const w = window.open("", "_blank")
                      if (!w) return
                      w.document.write(generateInvoiceHTML(selected, false))
                      w.document.close()
                    }}
                  >
                    <FileText size={14} />
                    پیش‌فاکتور
                  </Button>
                  <Button
                    size="sm"
                    className="gap-1.5 bg-violet-700 text-white hover:bg-violet-800"
                    onClick={() => {
                      const w = window.open("", "_blank")
                      if (!w) return
                      w.document.write(generateInvoiceHTML(selected, true))
                      w.document.close()
                    }}
                  >
                    <FileCheck size={14} />
                    فاکتور رسمی
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex h-40 items-center justify-center">
              <Loader2 size={20} className="animate-spin text-slate-400" />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

function InfoRow({
  icon: Icon,
  label,
  value,
  ltr,
  full,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>
  label: string
  value: string
  ltr?: boolean
  full?: boolean
}) {
  return (
    <div
      className={`flex items-start gap-2 ${full ? "sm:col-span-2" : ""}`}
    >
      <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-violet-500/10 text-violet-600">
        <Icon size={14} />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="text-[11px] text-slate-500">{label}</span>
        <span
          className="text-sm font-medium text-slate-800"
          dir={ltr ? "ltr" : "rtl"}
        >
          {value}
        </span>
      </div>
    </div>
  )
}

function generateInvoiceHTML(order: AdminOrder, official: boolean): string {
  const date = new Date(order.createdAt).toLocaleDateString("fa-IR")
  const items = order.items
    .map((it, i) => `
    <tr>
      <td style="padding:6px 8px;border:1px solid #ddd;text-align:center;">${i + 1}</td>
      <td style="padding:6px 8px;border:1px solid #ddd;">${it.name}</td>
      <td style="padding:6px 8px;border:1px solid #ddd;text-align:center;">${toPersianDigits(it.qty)}</td>
      <td style="padding:6px 8px;border:1px solid #ddd;text-align:left;direction:ltr">${toPersianDigits(it.price.toLocaleString())}</td>
      <td style="padding:6px 8px;border:1px solid #ddd;text-align:left;direction:ltr">${toPersianDigits((it.price * it.qty).toLocaleString())}</td>
    </tr>`,
    )
    .join("")

  return `<!DOCTYPE html>
<html dir="rtl">
<head><meta charset="UTF-8"><title>${official ? "فاکتور" : "پیش‌فاکتور"} - ${order.orderId}</title>
<style>
  body{font-family:Tahoma,Arial,sans-serif;margin:20px;color:#333}
  .header{text-align:center;border-bottom:2px solid #059669;padding-bottom:10px;margin-bottom:20px}
  .header h1{color:#059669;margin:0 0 4px 0;font-size:18px}
  .header p{color:#666;margin:0;font-size:11px}
  .info{display:flex;justify-content:space-between;margin-bottom:16px;font-size:12px}
  .info div{flex:1}
  .info label{color:#888;display:block;font-size:10px}
  table{width:100%;border-collapse:collapse;margin-bottom:12px;font-size:12px}
  th{background:#059669;color:#fff;padding:7px 8px;font-size:11px}
  .totals{width:300px;margin-right:auto;font-size:12px}
  .totals td{padding:4px 8px}
  .totals .final td{font-weight:bold;font-size:14px;color:#059669;border-top:2px solid #059669}
  .footer{text-align:center;margin-top:20px;padding-top:10px;border-top:1px solid #ddd;font-size:10px;color:#888}
  .stamp{text-align:left;margin-top:16px}
  .stamp div{display:inline-block;border:2px solid #059669;border-radius:8px;padding:6px 14px;color:#059669;font-weight:bold;font-size:13px}
  .badge{display:inline-block;background:#05966910;color:#059669;border:1px solid #059669;border-radius:4px;padding:2px 8px;font-size:10px}
  @media print{body{margin:10mm} .no-print{display:none}}
</style></head>
<body>
  <div class="header">
    <h1>${official ? "فاکتور فروش" : "پیش‌فاکتور"}</h1>
     <p>ایران افق | Iran Ofogh — واردات و فروش محصولات دیجیتال</p>
  </div>
  <div style="display:flex;justify-content:space-between;margin-bottom:16px;font-size:12px">
    <div>
      <label>شماره ${official ? "فاکتور" : "پیش‌فاکتور"}</label>
      <div><b dir="ltr">${order.orderId}</b></div>
      <label style="display:block;margin-top:6px;color:#888;font-size:10px">تاریخ</label>
      <div>${date}</div>
    </div>
    <div>
      <label>مشتری</label>
      <div><b>${order.customerName}</b></div>
      <label style="display:block;margin-top:6px;color:#888;font-size:10px">تلفن</label>
      <div dir="ltr">${toPersianDigits(order.customerPhone)}</div>
      ${order.customerEmail ? `<label style="display:block;margin-top:6px;color:#888;font-size:10px">ایمیل</label><div>${order.customerEmail}</div>` : ""}
    </div>
    <div>
      <label>آدرس</label>
      <div><b>${order.city}</b></div>
      <div style="font-size:11px;color:#666">${order.address}</div>
      <div style="margin-top:4px"><span class="badge">${ORDER_STATUS_LABEL[order.status] ?? order.status}</span></div>
    </div>
  </div>
  <table>
    <tr><th style="width:40px">ردیف</th><th>کالا</th><th style="width:50px">تعداد</th><th style="width:100px">قیمت واحد</th><th style="width:100px">جمع</th></tr>
    ${items}
  </table>
  <table class="totals">
    <tr><td>جمع کل</td><td style="text-align:left;direction:ltr">${toPersianDigits(order.subtotal.toLocaleString())} تومان</td></tr>
    ${order.discount > 0 ? `<tr><td style="color:#059669">تخفیف</td><td style="text-align:left;direction:ltr;color:#059669">(${toPersianDigits(order.discount.toLocaleString())}) تومان</td></tr>` : ""}
    <tr><td>هزینه ارسال</td><td style="text-align:left;direction:ltr">${toPersianDigits(order.shipping.toLocaleString())} تومان</td></tr>
    <tr class="final"><td>مبلغ قابل پرداخت</td><td style="text-align:left;direction:ltr">${toPersianDigits(order.total.toLocaleString())} تومان</td></tr>
  </table>
  <div style="display:flex;justify-content:space-between;align-items:end;margin-top:16px">
    <div style="font-size:11px;color:#666">
      روش پرداخت: ${order.paymentMethod === "online" ? "آنلاین" : "پرداخت در محل"}
      ${order.notes ? `<br><br><b>یادداشت:</b> ${order.notes}` : ""}
    </div>
    ${official ? `<div class="stamp"><div>مهر و امضا</div></div>` : ""}
  </div>
  <div class="footer">
    <p>ایران افق | Iran Ofogh — ${companyInfo.phones[0]} — ${companyInfo.address}</p>
    <p>این سند ${official ? "فاکتور رسمی" : "پیش‌فاکتور"} می‌باشد و ارزش قانونی دارد.</p>
  </div>
  <div class="no-print" style="text-align:center;margin-top:16px">
    <button onclick="window.print()" style="background:#059669;color:#fff;border:none;border-radius:6px;padding:8px 20px;cursor:pointer;font-size:13px">چاپ</button>
  </div>
</body></html>`
}

function TotalRow({
  label,
  value,
  bold,
  tone,
}: {
  label: string
  value: string
  bold?: boolean
  tone?: "violet"
}) {
  return (
    <div className="flex items-center justify-between">
      <span
        className={`${bold ? "font-bold text-slate-800" : "text-slate-600"}`}
      >
        {label}
      </span>
      <span
        className={`${bold ? "text-base font-bold text-violet-700" : tone === "violet" ? "text-violet-600" : "text-slate-800"} ${bold ? "" : "font-medium"}`}
      >
        {value}
      </span>
    </div>
  )
}
