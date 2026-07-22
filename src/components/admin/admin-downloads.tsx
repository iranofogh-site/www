"use client"

import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import { Plus, Search, Pencil, Trash2, Download, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { cn, toPersianDigits } from "@/lib/utils"
import type { AdminBlogArticle } from "@/lib/admin-types"

const FILE_TYPES = ["PDF", "DOCX", "XLSX", "EXE", "ZIP", "MP4"]
const ICONS = [
  "FileText", "Download", "Zap", "HardDrive", "FileSpreadsheet",
  "FileArchive", "Video", "BookOpen",
]
const COLORS = [
  "from-primary to-violet-600",
  "from-amber-500 to-orange-600",
  "from-violet-500 to-purple-600",
  "from-yellow-500 to-amber-500",
  "from-rose-500 to-red-600",
  "from-violet-500 to-purple-600",
  "from-orange-500 to-red-500",
  "from-purple-500 to-violet-600",
]

interface FormState {
  id?: string
  title: string
  description: string
  fileUrl: string
  fileSize: string
  fileType: string
  icon: string
  color: string
  downloadCount: string
}

const EMPTY_FORM: FormState = {
  title: "",
  description: "",
  fileUrl: "#",
  fileSize: "",
  fileType: "PDF",
  icon: "FileText",
  color: "from-primary to-violet-600",
  downloadCount: "0",
}

export function AdminDownloads() {
  const [files, setFiles] = useState<AdminBlogArticle[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/downloads")
      const data = await res.json()
      setFiles(data.downloads ?? [])
    } catch {
      toast.error("خطا در دریافت فایل‌ها")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const id = setTimeout(() => load(), 0)
    return () => clearTimeout(id)
  }, [])

  const filtered = useMemo(() => {
    if (!search.trim()) return files
    const q = search.trim().toLowerCase()
    return files.filter(
      (f) =>
        f.title.toLowerCase().includes(q) ||
        f.excerpt.toLowerCase().includes(q) ||
        ((f as any).fileType || "").toLowerCase().includes(q)
    )
  }, [files, search])

  function openCreate() {
    setForm({ ...EMPTY_FORM })
    setFormOpen(true)
  }

  function openEdit(file: AdminBlogArticle) {
    const meta = file as any
    setForm({
      id: file.id,
      title: file.title,
      description: file.excerpt,
      fileUrl: meta.fileUrl || "#",
      fileSize: meta.fileSize || "",
      fileType: meta.fileType || "PDF",
      icon: file.icon,
      color: file.color,
      downloadCount: String(file.readTime || 0),
    })
    setFormOpen(true)
  }

  async function handleSave() {
    if (!form.title) {
      toast.error("عنوان فایل الزامی است")
      return
    }
    setSaving(true)
    try {
      const payload = {
        title: form.title,
        excerpt: form.description,
        content: form.description,
        category: "دانلود",
        author: "ادمین",
        authorRole: "مدیر سایت",
        date: new Date().toLocaleDateString("fa-IR"),
        readTime: Number(form.downloadCount) || 0,
        icon: form.icon,
        color: form.color,
        tags: ["دانلود"],
        isEducational: false,
        isDownloadable: true,
        fileUrl: form.fileUrl,
        fileSize: form.fileSize,
        fileType: form.fileType,
      }
      const url = form.id ? `/api/admin/downloads/${form.id}` : "/api/admin/downloads"
      const method = form.id ? "PUT" : "POST"
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => null)
        throw new Error(err?.error ?? "خطا در ذخیره")
      }
      toast.success(form.id ? "فایل به‌روزرسانی شد" : "فایل ایجاد شد")
      setFormOpen(false)
      setForm({ ...EMPTY_FORM, id: `dl-${Date.now()}` })
      load()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "خطا در ذخیره")
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!deleteId) return
    try {
      await fetch(`/api/admin/downloads/${deleteId}`, { method: "DELETE" })
      toast.success("فایل حذف شد")
      setDeleteId(null)
      load()
    } catch {
      toast.error("خطا در حذف فایل")
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <Card className="overflow-hidden border-slate-200 shadow-sm">
        <CardHeader className="border-b bg-slate-50/60 py-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="flex items-center gap-2 text-sm text-slate-700">
              <Download size={16} className="text-violet-600" />
              مدیریت فایل‌های دانلودی
            </CardTitle>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute right-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="جستجو..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-9 w-48 pr-9 text-xs"
                />
              </div>
              <Button size="sm" className="gap-1 text-xs" onClick={openCreate}>
                <Plus size={14} />
                افزودن
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-4">
              <Skeleton className="mb-2 h-8 w-full" />
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-muted-foreground">
              <Download className="mb-2 h-10 w-10 opacity-50" />
              <p className="text-sm">فایلی یافت نشد</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs">عنوان</TableHead>
                  <TableHead className="text-xs">نوع</TableHead>
                  <TableHead className="text-xs">حجم</TableHead>
                  <TableHead className="text-xs">دانلود</TableHead>
                  <TableHead className="text-right text-xs">عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((file) => {
                  const meta = file as any
                  return (
                    <TableRow key={file.id}>
                      <TableCell className="max-w-[260px] text-xs font-medium">
                        <div className="flex items-center gap-2">
                          <div className={cn("rounded-md bg-gradient-to-br p-1.5 text-white", file.color)}>
                            <span className="text-[10px]">{file.icon.charAt(0)}</span>
                          </div>
                          <span className="line-clamp-1">{file.title}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs">
                        <Badge variant="secondary">{meta.fileType || "PDF"}</Badge>
                      </TableCell>
                      <TableCell className="text-xs">{meta.fileSize || "-"}</TableCell>
                      <TableCell className="text-xs">{toPersianDigits(file.readTime || 0)} بار</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => openEdit(file)}
                          >
                            <Pencil size={14} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-destructive hover:text-destructive"
                            onClick={() => setDeleteId(file.id)}
                          >
                            <Trash2 size={14} />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{form.id ? "ویرایش فایل" : "فایل جدید"}</DialogTitle>
            <DialogDescription className="text-xs">
              مشخصات فایل دانلودی را وارد کنید
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label className="text-xs">عنوان فایل</Label>
              <Input
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                className="text-xs"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs">توضیحات</Label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                className="text-xs"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label className="text-xs">نوع فایل</Label>
                <select
                  value={form.fileType}
                  onChange={(e) => setForm((f) => ({ ...f, fileType: e.target.value }))}
                  className="h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-xs"
                >
                  {FILE_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label className="text-xs">حجم فایل</Label>
                <Input
                  value={form.fileSize}
                  onChange={(e) => setForm((f) => ({ ...f, fileSize: e.target.value }))}
                  placeholder="مثلاً ۱۲ MB"
                  className="text-xs"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs">تعداد دانلود</Label>
                <Input
                  type="number"
                  value={form.downloadCount}
                  onChange={(e) => setForm((f) => ({ ...f, downloadCount: e.target.value }))}
                  className="text-xs"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs">لینک دانلود</Label>
              <Input
                value={form.fileUrl}
                onChange={(e) => setForm((f) => ({ ...f, fileUrl: e.target.value }))}
                placeholder="https://..."
                dir="ltr"
                className="text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs">آیکون</Label>
                <select
                  value={form.icon}
                  onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))}
                  className="h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-xs"
                >
                  {ICONS.map((ic) => (
                    <option key={ic} value={ic}>{ic}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label className="text-xs">رنگ</Label>
                <select
                  value={form.color}
                  onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))}
                  className="h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-xs"
                >
                  {COLORS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" size="sm" onClick={() => setFormOpen(false)}>
              انصراف
            </Button>
            <Button size="sm" onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
              {form.id ? "به‌روزرسانی" : "ایجاد"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-sm">حذف فایل</AlertDialogTitle>
            <AlertDialogDescription className="text-xs">
              آیا از حذف این فایل اطمینان دارید؟ این عمل قابل بازگشت نیست.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel asChild>
              <Button variant="outline" size="sm">انصراف</Button>
            </AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button variant="destructive" size="sm" onClick={handleDelete}>
                حذف
              </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
