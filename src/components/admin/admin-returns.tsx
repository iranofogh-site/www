"use client"

import { useState, useEffect } from "react"
import { toast } from "sonner"
import {
  PackageX, Search, Eye, Loader2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import {
  Card, CardContent, CardHeader, CardTitle,
} from "@/components/ui/card"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import { formatPrice, toPersianDigits } from "@/lib/utils"

interface ReturnRequest {
  id: string
  orderId: string
  customerName: string
  customerPhone: string
  reason: string
  status: "pending" | "approved" | "rejected" | "received" | "refunded"
  refundAmount?: number
  createdAt: string
  updatedAt: string
}

const STATUS_OPTIONS = [
  { value: "pending", label: "در انتظار بررسی" },
  { value: "approved", label: "تأیید شده" },
  { value: "rejected", label: "رد شده" },
  { value: "received", label: "دریافت شده" },
  { value: "refunded", label: "بازگشت وجه" },
]

const STATUS_VARIANT: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  pending: "secondary",
  approved: "default",
  rejected: "destructive",
  received: "default",
  refunded: "default",
}

export function AdminReturns() {
  const [requests, setRequests] = useState<ReturnRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [selected, setSelected] = useState<ReturnRequest | null>(null)
  const [statusChanging, setStatusChanging] = useState<string | null>(null)
  const [refundAmount, setRefundAmount] = useState("")

  async function load() {
    setLoading(true)
    try {
      const params = filterStatus !== "all" ? `?status=${filterStatus}` : ""
      const res = await fetch(`/api/admin/returns${params}`)
      const data = await res.json()
      setRequests(data.requests ?? [])
    } catch { toast.error("خطا در دریافت درخواست‌ها") }
    finally { setLoading(false) }
  }

  useEffect(() => {
    const id = setTimeout(() => load(), 0)
    return () => clearTimeout(id)
  }, [filterStatus])

  async function handleStatusChange(id: string, status: string) {
    setStatusChanging(id)
    try {
      const body: Record<string, unknown> = { status }
      if (status === "refunded") {
        body.refundAmount = refundAmount ? parseInt(refundAmount) : 0
      }
      const res = await fetch(`/api/admin/returns?id=${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      if (!res.ok) throw new Error("خطا")
      toast.success("وضعیت بروزرسانی شد")
      setSelected(null)
      load()
    } catch { toast.error("خطا در بروزرسانی") }
    finally { setStatusChanging(null); setRefundAmount("") }
  }

  const filtered = requests.filter(r =>
    !search || r.customerName.includes(search) || r.customerPhone.includes(search) || r.orderId.includes(search)
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <PackageX className="h-5 w-5" /> مدیریت مرجوعی کالا
        </h2>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input placeholder="جستجوی نام، موبایل یا سفارش..." value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-xs" />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">همه وضعیت‌ها</SelectItem>
                {STATUS_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin" /></div>
          ) : filtered.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground">درخواست مرجوعی ثبت نشده</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>سفارش</TableHead>
                  <TableHead>مشتری</TableHead>
                  <TableHead>تاریخ</TableHead>
                  <TableHead>وضعیت</TableHead>
                  <TableHead className="text-right">عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-mono text-xs">{r.orderId}</TableCell>
                    <TableCell>
                      <div className="text-sm font-medium">{r.customerName}</div>
                      <div className="text-xs text-muted-foreground">{r.customerPhone}</div>
                    </TableCell>
                    <TableCell className="text-xs">{new Date(r.createdAt).toLocaleDateString("fa-IR")}</TableCell>
                    <TableCell>
                      <Badge variant={STATUS_VARIANT[r.status]}>
                        {STATUS_OPTIONS.find((o) => o.value === r.status)?.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button variant="outline" size="sm" onClick={() => { setSelected(r); setRefundAmount("") }}>
                        <Eye className="ml-1 h-3 w-3" /> مشاهده
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!selected} onOpenChange={(o) => { if (!o) setSelected(null) }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <PackageX className="h-5 w-5" /> جزئیات درخواست مرجوعی
            </DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-muted-foreground">سفارش:</span> <span className="font-mono">{selected.orderId}</span></div>
                <div><span className="text-muted-foreground">مشتری:</span> {selected.customerName}</div>
                <div><span className="text-muted-foreground">موبایل:</span> {selected.customerPhone}</div>
                <div><span className="text-muted-foreground">تاریخ:</span> {new Date(selected.createdAt).toLocaleDateString("fa-IR")}</div>
              </div>

              <div>
                <Label className="text-sm text-muted-foreground">دلیل مرجوعی</Label>
                <p className="mt-1 rounded-lg bg-slate-50 p-3 text-sm">{selected.reason}</p>
              </div>

              <div className="flex flex-col gap-2 border-t pt-4">
                <Label className="text-sm font-medium">تغییر وضعیت</Label>
                <div className="flex flex-wrap gap-2">
                  {STATUS_OPTIONS.map((opt) => (
                    <Button
                      key={opt.value}
                      size="sm"
                      variant={selected.status === opt.value ? "default" : "outline"}
                      disabled={statusChanging === selected.id}
                      onClick={() => {
                        if (opt.value === "refunded") {
                          if (!refundAmount) { toast.error("مبلغ بازگشت را وارد کنید"); return }
                        }
                        handleStatusChange(selected.id, opt.value)
                      }}
                    >
                      {statusChanging === selected.id && <Loader2 className="ml-1 h-3 w-3 animate-spin" />}
                      {opt.label}
                    </Button>
                  ))}
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <Label className="text-xs">مبلغ بازگشت (تومان):</Label>
                  <Input
                    type="number"
                    value={refundAmount}
                    onChange={(e) => setRefundAmount(e.target.value)}
                    placeholder="۰"
                    className="max-w-40"
                  />
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
