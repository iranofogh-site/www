"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Calculator, Percent, DollarSign, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { formatPrice, toPersianDigits } from "@/lib/utils"

export function AdminPriceInquiry() {
  const [costPrice, setCostPrice] = useState("")
  const [profitPercent, setProfitPercent] = useState("30")
  const [finalPrice, setFinalPrice] = useState<number | null>(null)
  const [profitAmount, setProfitAmount] = useState<number | null>(null)

  const calculate = () => {
    const cost = Number(costPrice)
    const percent = Number(profitPercent)
    if (!cost || cost <= 0) {
      toast.error("قیمت تمام شده را وارد کنید")
      return
    }
    if (!percent || percent <= 0) {
      toast.error("درصد سود را وارد کنید")
      return
    }
    const profit = Math.round(cost * (percent / 100))
    const price = cost + profit
    setProfitAmount(profit)
    setFinalPrice(price)
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-700">
        <Calculator size={16} className="text-violet-600" />
        استعلام قیمت و محاسبه سود
      </h2>

      <Card className="border-slate-200">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs">قیمت تمام شده (تومان)</Label>
              <Input type="number" value={costPrice} onChange={(e) => setCostPrice(e.target.value)} placeholder="مثلاً 30000000" dir="ltr" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs">درصد سود مورد نظر</Label>
              <div className="relative">
                <Input type="number" value={profitPercent} onChange={(e) => setProfitPercent(e.target.value)} placeholder="30" dir="ltr" className="pl-7" />
                <Percent size={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              </div>
            </div>
            <div className="flex items-end">
              <Button onClick={calculate} className="w-full bg-violet-600 text-white hover:bg-violet-700 gap-1.5">
                <Calculator size={15} />
                محاسبه
              </Button>
            </div>
          </div>

          {finalPrice !== null && profitAmount !== null && (
            <div className="mt-4 grid grid-cols-1 gap-3 rounded-lg border border-violet-100 bg-violet-50/50 p-4 sm:grid-cols-3">
              <div className="text-center">
                <span className="text-[11px] text-slate-500">قیمت تمام شده</span>
                <p className="mt-1 text-lg font-bold text-slate-700">{formatPrice(Number(costPrice))}</p>
              </div>
              <div className="text-center">
                <span className="text-[11px] text-slate-500">سود شما</span>
                <p className="mt-1 text-lg font-bold text-violet-600">{formatPrice(profitAmount)}</p>
                <p className="text-[10px] text-violet-500">{toPersianDigits(Number(profitPercent))}%</p>
              </div>
              <div className="text-center">
                <span className="text-[11px] text-slate-500">قیمت فروش پیشنهادی</span>
                <p className="mt-1 text-lg font-bold text-slate-900">{formatPrice(finalPrice)}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-slate-200">
        <CardHeader className="border-b bg-slate-50/60 py-3">
          <CardTitle className="flex items-center gap-2 text-sm text-slate-700">
            <DollarSign size={14} className="text-violet-600" />
            محاسبه تخفیف
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <DiscountCalculator />
        </CardContent>
      </Card>
    </div>
  )
}

function DiscountCalculator() {
  const [originalPrice, setOriginalPrice] = useState("")
  const [discountPercent, setDiscountPercent] = useState("")
  const [result, setResult] = useState<{ discount: number; final: number } | null>(null)

  const calculate = () => {
    const price = Number(originalPrice)
    const percent = Number(discountPercent)
    if (!price || price <= 0) return
    if (!percent || percent <= 0 || percent > 100) return
    const discount = Math.round(price * (percent / 100))
    setResult({ discount, final: price - discount })
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Input type="number" value={originalPrice} onChange={(e) => setOriginalPrice(e.target.value)} placeholder="قیمت اصلی" dir="ltr" />
        <div className="relative">
          <Input type="number" value={discountPercent} onChange={(e) => setDiscountPercent(e.target.value)} placeholder="درصد تخفیف" dir="ltr" className="pl-7" />
          <Percent size={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
        </div>
        <Button onClick={calculate} variant="outline">محاسبه</Button>
      </div>
      {result && (
        <div className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3 text-sm">
          <div>
            <span className="text-[11px] text-slate-500">مبلغ تخفیف</span>
            <p className="font-bold text-rose-600">{formatPrice(result.discount)}</p>
          </div>
          <div>
            <span className="text-[11px] text-slate-500">قیمت نهایی</span>
            <p className="font-bold text-violet-600">{formatPrice(result.final)}</p>
          </div>
        </div>
      )}
    </div>
  )
}
