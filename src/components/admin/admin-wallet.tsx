"use client"

import { useState, useEffect } from "react"
import { Wallet, Search, ArrowUpDown, Plus, Loader2, RefreshCw, ChevronLeft, ChevronRight, Copy, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { toast } from "sonner"

interface WalletUser {
  id: string
  name: string | null
  family: string | null
  email: string | null
  phone: string | null
  role: string
}

interface WalletEntry {
  id: string
  userId: string
  balance: number
  points: number
  tier: string
  totalDeposited: number
  totalSpent: number
  createdAt: string
  user: WalletUser
}

interface Transaction {
  id: string
  walletId: string
  type: string
  amount: number
  balanceBefore: number
  balanceAfter: number
  description: string | null
  status: string
  createdAt: string
}

function toFa(n: number | string): string {
  return String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)])
}

function formatRial(n: number): string {
  return toFa(n.toLocaleString("fa-IR"))
}

const TRANSACTION_TYPES: Record<string, { label: string; color: string }> = {
  deposit: { label: "واریز", color: "text-emerald-600 bg-emerald-50" },
  withdrawal: { label: "برداشت", color: "text-rose-600 bg-rose-50" },
  payment: { label: "پرداخت", color: "text-blue-600 bg-blue-50" },
  refund: { label: "بازگشت", color: "text-amber-600 bg-amber-50" },
  admin_adjust: { label: "تعدیل ادمین", color: "text-violet-600 bg-violet-50" },
}

export function AdminWallet() {
  const [wallets, setWallets] = useState<WalletEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [sortBy, setSortBy] = useState<"balance" | "points">("balance")
  const [sortAsc, setSortAsc] = useState(false)
  const [selectedWallet, setSelectedWallet] = useState<WalletEntry | null>(null)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [txLoading, setTxLoading] = useState(false)
  const [showAdjust, setShowAdjust] = useState(false)
  const [adjustAmount, setAdjustAmount] = useState("")
  const [adjustDesc, setAdjustDesc] = useState("")
  const [adjusting, setAdjusting] = useState(false)
  const [page, setPage] = useState(0)
  const [copied, setCopied] = useState("")
  const perPage = 20

  useEffect(() => { loadWallets() }, [])

  async function loadWallets() {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/wallet")
      const data = await res.json()
      setWallets(data.wallets || [])
    } catch {
      toast.error("خطا در دریافت اطلاعات کیف پول")
      setWallets([])
    }
    setLoading(false)
  }

  async function loadTransactions(walletId: string) {
    setTxLoading(true)
    try {
      const res = await fetch(`/api/admin/wallet?walletId=${walletId}`)
      const data = await res.json()
      setTransactions(data.transactions || [])
    } catch {
      setTransactions([])
    }
    setTxLoading(false)
  }

  async function handleAdjust() {
    if (!selectedWallet || !adjustAmount) return
    const amount = parseInt(adjustAmount)
    if (isNaN(amount) || amount === 0) {
      toast.error("مقدار معتبر وارد کنید")
      return
    }
    setAdjusting(true)
    try {
      const res = await fetch("/api/admin/wallet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: selectedWallet.userId,
          amount,
          description: adjustDesc || undefined,
        }),
      })
      if (res.ok) {
        toast.success(`کیف پول با ${formatRial(Math.abs(amount))} تومان ${amount > 0 ? "شارژ" : "برداشت"} شد`)
        setShowAdjust(false)
        setAdjustAmount("")
        setAdjustDesc("")
        setSelectedWallet(null)
        loadWallets()
      } else {
        const err = await res.json()
        toast.error(err.error || "خطا در عملیات")
      }
    } catch {
      toast.error("خطا در ارتباط با سرور")
    }
    setAdjusting(false)
  }

  const sorted = [...wallets]
    .filter((w) =>
      w.user.name?.includes(search) ||
      w.user.family?.includes(search) ||
      w.user.email?.includes(search) ||
      w.user.phone?.includes(search)
    )
    .sort((a, b) => {
      const val = sortBy === "balance" ? a.balance - b.balance : a.points - b.points
      return sortAsc ? val : -val
    })

  const paged = sorted.slice(page * perPage, (page + 1) * perPage)
  const totalPages = Math.ceil(sorted.length / perPage)

  function copyId(id: string) {
    navigator.clipboard.writeText(id)
    setCopied(id)
    setTimeout(() => setCopied(""), 1500)
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2"><Wallet size={16} />مدیریت کیف پول کاربران</span>
            <Button size="sm" variant="outline" onClick={loadWallets} disabled={loading}>
              <RefreshCw size={12} className={loading ? "animate-spin" : ""} /> بروزرسانی
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex flex-wrap gap-2">
            <div className="relative flex-1">
              <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input placeholder="جستجوی کاربر..." value={search} onChange={(e) => setSearch(e.target.value)} className="pr-9 text-sm" />
            </div>
            <Button size="sm" variant="outline" onClick={() => { setSortBy("balance"); setSortAsc(!sortAsc) }}>
              <ArrowUpDown size={12} /> موجودی
            </Button>
            <Button size="sm" variant="outline" onClick={() => { setSortBy("points"); setSortAsc(!sortAsc) }}>
              <ArrowUpDown size={12} /> امتیاز
            </Button>
          </div>

          {loading ? (
            <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-violet-600" /></div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b text-slate-500">
                      <th className="p-2 text-right">کاربر</th>
                      <th className="p-2 text-center">موجودی</th>
                      <th className="p-2 text-center">امتیاز</th>
                      <th className="p-2 text-center">سطح</th>
                      <th className="p-2 text-center">واریز کل</th>
                      <th className="p-2 text-center">مصرف کل</th>
                      <th className="p-2 text-center">عملیات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paged.map((w) => (
                      <tr key={w.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                        <td className="p-2">
                          <div className="font-medium text-slate-800">
                            {w.user.name || w.user.family ? `${w.user.name || ""} ${w.user.family || ""}`.trim() : w.user.email || w.user.phone || "—"}
                          </div>
                          <div className="text-[10px] text-slate-400">{w.user.email || w.user.phone || ""}</div>
                        </td>
                        <td className="p-2 text-center font-bold text-violet-700">{formatRial(w.balance)}</td>
                        <td className="p-2 text-center text-amber-600">{toFa(w.points)}</td>
                        <td className="p-2 text-center">
                          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] text-amber-700">
                            {w.tier || "—"}
                          </span>
                        </td>
                        <td className="p-2 text-center text-emerald-600">{formatRial(w.totalDeposited)}</td>
                        <td className="p-2 text-center text-rose-600">{formatRial(w.totalSpent)}</td>
                        <td className="p-2 text-center">
                          <div className="flex justify-center gap-1">
                            <button
                              onClick={() => {
                                setSelectedWallet(w)
                                setShowAdjust(true)
                                setAdjustAmount("")
                                setAdjustDesc("")
                              }}
                              className="rounded p-1 text-violet-400 hover:bg-violet-50 hover:text-violet-600"
                              title="تعدیل موجودی"
                            >
                              <Plus size={12} />
                            </button>
                            <button
                              onClick={() => {
                                setSelectedWallet(w)
                                loadTransactions(w.id)
                              }}
                              className="rounded px-1.5 py-0.5 text-[10px] text-slate-500 hover:bg-slate-100"
                              title="تراکنش‌ها"
                            >
                              تراکنش
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {paged.length === 0 && (
                      <tr><td colSpan={7} className="p-8 text-center text-slate-400">کیف پولی یافت نشد</td></tr>
                    )}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-500">
                  <button onClick={() => setPage(Math.max(0, page - 1))} disabled={page === 0} className="rounded p-1 hover:bg-slate-100 disabled:opacity-30">
                    <ChevronRight size={14} />
                  </button>
                  <span>{toFa(page + 1)} از {toFa(totalPages)}</span>
                  <button onClick={() => setPage(Math.min(totalPages - 1, page + 1))} disabled={page >= totalPages - 1} className="rounded p-1 hover:bg-slate-100 disabled:opacity-30">
                    <ChevronLeft size={14} />
                  </button>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Adjust Balance Modal */}
      {showAdjust && selectedWallet && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="text-sm">تعدیل موجودی کیف پول</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-xs text-slate-500">
                کاربر: <span className="font-medium text-slate-700">
                  {selectedWallet.user.name || selectedWallet.user.family
                    ? `${selectedWallet.user.name || ""} ${selectedWallet.user.family || ""}`.trim()
                    : selectedWallet.user.email || selectedWallet.user.phone || "—"}
                </span>
                <br />
                موجودی فعلی: <span className="font-bold text-violet-700">{formatRial(selectedWallet.balance)}</span>
              </div>
              <div>
                <Label className="text-xs">مقدار (تومان)</Label>
                <Input
                  type="number"
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(e.target.value)}
                  placeholder="مثبت = شارژ، منفی = برداشت"
                  className="text-sm"
                />
                <p className="mt-1 text-[10px] text-slate-400">عدد مثبت برای شارژ، عدد منفی برای برداشت</p>
              </div>
              <div>
                <Label className="text-xs">توضیح (اختیاری)</Label>
                <Input value={adjustDesc} onChange={(e) => setAdjustDesc(e.target.value)} placeholder="دلیل تعدیل..." className="text-sm" />
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={handleAdjust} disabled={adjusting || !adjustAmount}>
                  {adjusting && <Loader2 className="ml-1 h-3 w-3 animate-spin" />}
                  تایید
                </Button>
                <Button size="sm" variant="outline" onClick={() => { setShowAdjust(false); setSelectedWallet(null) }}>
                  لغو
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Transactions Modal */}
      {selectedWallet && !showAdjust && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <Card className="w-full max-w-lg max-h-[70vh] overflow-y-auto">
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-sm">
                <span>تراکنش‌های کیف پول</span>
                <button
                  onClick={() => { setSelectedWallet(null); setTransactions([]) }}
                  className="rounded p-1 text-slate-400 hover:bg-slate-100"
                >
                  ✕
                </button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {txLoading ? (
                <div className="flex justify-center py-6"><Loader2 className="h-5 w-5 animate-spin text-violet-600" /></div>
              ) : transactions.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-400">تراکنشی یافت نشد</p>
              ) : (
                <div className="space-y-2">
                  {transactions.map((tx) => {
                    const ttype = TRANSACTION_TYPES[tx.type] || { label: tx.type, color: "bg-slate-50 text-slate-600" }
                    return (
                      <div key={tx.id} className="flex items-center justify-between rounded-lg border p-3 text-xs">
                        <div className="flex flex-col">
                          <span className="text-slate-800">{tx.description || "—"}</span>
                          <span className="text-[10px] text-slate-400">
                            {new Intl.DateTimeFormat("fa-IR", { dateStyle: "short", timeStyle: "short" }).format(new Date(tx.createdAt))}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-right">
                          <span className={`rounded px-2 py-0.5 text-[10px] ${ttype.color}`}>{ttype.label}</span>
                          <span className={`font-bold ${tx.amount >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                            {tx.amount >= 0 ? "+" : ""}{formatRial(tx.amount)}
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
