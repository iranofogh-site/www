"use client"

import { useState, useRef } from "react"
import { Upload, Download, Package, FileSpreadsheet, AlertCircle, CheckCircle2, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

function toFa(n: number | string): string {
  return String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)])
}

export function AdminBulkOperations() {
  const [file, setFile] = useState<File | null>(null)
  const [importing, setImporting] = useState(false)
  const [importResult, setImportResult] = useState<{ success: number; errors: string[] } | null>(null)
  const [bulkAction, setBulkAction] = useState("")
  const [bulkValue, setBulkValue] = useState("")
  const [bulkResult, setBulkResult] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  async function handleImport() {
    if (!file) return
    setImporting(true)
    setImportResult(null)
    const formData = new FormData()
    formData.append("file", file)
    try {
      const res = await fetch("/api/admin/products/import", { method: "POST", body: formData })
      const data = await res.json()
      setImportResult(data)
    } catch {
      setImportResult({ success: 0, errors: ["خطا در ارتباط با سرور"] })
    }
    setImporting(false)
  }

  async function handleBulkEdit() {
    if (!bulkAction || !bulkValue) return
    setBulkResult(null)
    try {
      const res = await fetch("/api/admin/products/bulk-edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: bulkAction, value: bulkValue }),
      })
      const data = await res.json()
      setBulkResult(data.message || `✅ ${toFa(data.count || 0)} محصول با موفقیت به‌روزرسانی شد`)
    } catch {
      setBulkResult("❌ خطا در عملیات")
    }
  }

  async function handleExport() {
    try {
      const res = await fetch("/api/admin/products/export")
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url; a.download = "products-export.xlsx"
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      alert("خطا در خروجی گرفتن")
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm"><FileSpreadsheet size={16} />عملیات انبوه محصولات</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Export */}
          <div className="rounded-lg border border-slate-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-slate-700">خروجی Excel / CSV</h3>
                <p className="text-xs text-slate-500">دریافت لیست کامل محصولات در قالب Excel</p>
              </div>
              <Button size="sm" variant="outline" onClick={handleExport}>
                <Download size={14} /> خروجی
              </Button>
            </div>
          </div>

          {/* Import */}
          <div className="rounded-lg border border-slate-200 p-4">
            <h3 className="mb-2 text-sm font-medium text-slate-700">واردات Excel / CSV</h3>
            <p className="mb-3 text-xs text-slate-500">فایل Excel یا CSV با ستون‌های: name, price, category, stock, description</p>
            <div className="flex flex-wrap items-end gap-2">
              <div>
                <Label className="text-xs">انتخاب فایل</Label>
                <Input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" onChange={(e) => setFile(e.target.files?.[0] || null)} className="text-sm" />
              </div>
              <Button size="sm" onClick={handleImport} disabled={!file || importing}>
                {importing ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                {importing ? "در حال واردات..." : "واردات"}
              </Button>
            </div>
            {importResult && (
              <div className={`mt-3 rounded-lg p-3 text-xs ${importResult.errors.length > 0 ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-800"}`}>
                {importResult.success > 0 && <p className="flex items-center gap-1"><CheckCircle2 size={12} /> {toFa(importResult.success)} محصول با موفقیت وارد شد</p>}
                {importResult.errors.map((e, i) => <p key={i} className="flex items-center gap-1 text-rose-600"><AlertCircle size={12} /> {e}</p>)}
              </div>
            )}
          </div>

          {/* Bulk Edit */}
          <div className="rounded-lg border border-slate-200 p-4">
            <h3 className="mb-2 text-sm font-medium text-slate-700">ویرایش دسته‌جمعی</h3>
            <p className="mb-3 text-xs text-slate-500">اعمال تغییرات روی همه محصولات یا دسته خاص</p>
            <div className="flex flex-wrap gap-2">
              <select
                value={bulkAction}
                onChange={(e) => setBulkAction(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700"
              >
                <option value="">انتخاب عملیات</option>
                <option value="increase-price">افزایش قیمت (درصد)</option>
                <option value="decrease-price">کاهش قیمت (درصد)</option>
                <option value="set-stock">تنظیم موجودی</option>
                <option value="add-tag">افزودن برچسب</option>
                <option value="set-category">تنظیم دسته‌بندی</option>
              </select>
              <Input
                placeholder="مقدار"
                value={bulkValue}
                onChange={(e) => setBulkValue(e.target.value)}
                className="w-40 text-sm"
              />
              <Button size="sm" onClick={handleBulkEdit} disabled={!bulkAction || !bulkValue}>
                <Package size={14} /> اعمال
              </Button>
            </div>
            {bulkResult && (
              <p className="mt-2 text-xs text-slate-600">{bulkResult}</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
