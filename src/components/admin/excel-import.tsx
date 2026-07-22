"use client"

import { useRef, useState } from "react"
import { toast } from "sonner"
import { Upload, FileSpreadsheet, Loader2, Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

interface ExcelImportProps {
  endpoint: string
  templateName: string
  label: string
  templateDownloadUrl?: string
}

export function ExcelImport({ endpoint, templateName, label, templateDownloadUrl }: ExcelImportProps) {
  const [open, setOpen] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [result, setResult] = useState<{ created: number; failed: number; errors: { row: number; message: string }[] } | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null
    setFile(f)
    setResult(null)
  }

  async function handleUpload() {
    if (!file) {
      toast.error("لطفاً فایل اکسل را انتخاب کنید")
      return
    }
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append("file", file)
      const res = await fetch(endpoint, { method: "POST", body: fd })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error ?? "خطا در بارگذاری")
      }
      setResult({ created: data.created, failed: data.failed, errors: data.errors ?? [] })
      toast.success(`${data.created} مورد با موفقیت افزوده شد`)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "خطا در بارگذاری")
    } finally {
      setUploading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1 text-xs">
          <FileSpreadsheet size={14} />
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-sm">بارگذاری فایل اکسل</DialogTitle>
          <DialogDescription className="text-xs">
            فایل اکسل حاوی لیست {templateName} را انتخاب کنید. ستون‌ها باید مطابق فایل نمونه باشند.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div
            className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-300 p-6 text-center hover:border-violet-400"
            onClick={() => inputRef.current?.click()}
          >
            <Upload className="h-8 w-8 text-slate-400" />
            <p className="text-xs text-slate-600">
              {file ? file.name : "برای انتخاب فایل اینجا کلیک کنید (.xlsx, .xls)"}
            </p>
            <input
              ref={inputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              className="hidden"
              onChange={handleFile}
            />
          </div>

          {templateDownloadUrl && (
            <a href={templateDownloadUrl} download className="flex items-center justify-center gap-1 text-xs text-violet-600 hover:underline">
              <Download size={12} />
              دانلود فایل نمونه
            </a>
          )}

          {result && (
            <div className="rounded-md bg-slate-50 p-3 text-xs">
              <p className="font-medium text-emerald-600">✓ {result.created} مورد افزوده شد</p>
              {result.failed > 0 && (
                <p className="mt-1 font-medium text-destructive">✗ {result.failed} مورد با خطا</p>
              )}
              {result.errors.length > 0 && (
                <ul className="mt-2 max-h-32 overflow-auto text-[11px] text-muted-foreground">
                  {result.errors.slice(0, 10).map((e, idx) => (
                    <li key={idx}>
                      سطر {e.row}: {e.message}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={() => setOpen(false)}>
            بستن
          </Button>
          <Button size="sm" onClick={handleUpload} disabled={uploading || !file}>
            {uploading && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
            بارگذاری
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
