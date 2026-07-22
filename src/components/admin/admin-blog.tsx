"use client"

import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import Link from "next/link"
import { Plus, Search, Pencil, Trash2, FileText, Loader2, ExternalLink } from "lucide-react"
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
import { ExcelImport } from "@/components/admin/excel-import"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { cn, toPersianDigits } from "@/lib/utils"
import type { AdminBlogArticle } from "@/lib/admin-types"

const BLOG_CATEGORIES = [
  "ویدئو پروژکتور",
  "دوربین مداربسته",
  "برق خورشیدی",
  "قطعات کامپیوتر",
  "شبکه‌ها",
  "گیرنده‌ها و لوازم جانبی",
  "پروژکتورهای ویدیویی",
  "امنیت",
  "تلویزیون‌ها",
  "عمومی",
]

interface FormState {
  id?: string
  slug: string
  title: string
  excerpt: string
  content: string
  category: string
  author: string
  authorRole: string
  date: string
  readTime: string
  icon: string
  color: string
  tags: string
  images: string
}

const EMPTY_FORM: FormState = {
  slug: "",
  title: "",
  excerpt: "",
  content: "",
  category: "عمومی",
  author: "",
  authorRole: "",
  date: "",
  readTime: "5",
  icon: "FileText",
  color: "from-primary to-violet-600",
  tags: "",
  images: "",
}

const ICONS = [
  "Projector", "Camera", "Sun", "Cpu", "FileText", "Headphones",
  "ShieldCheck", "Truck", "Wrench", "Award", "Users", "Zap",
]

const COLORS = [
  "from-primary to-violet-600",
  "from-amber-500 to-orange-600",
  "from-violet-500 to-purple-600",
  "from-yellow-500 to-amber-500",
  "from-rose-500 to-red-600",
  "from-violet-500 to-purple-600",
  "from-rose-500 to-red-600",
  "from-purple-500 to-violet-600",
]

export function AdminBlog() {
  const [articles, setArticles] = useState<AdminBlogArticle[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/blog")
      const data = await res.json()
      setArticles(data.articles ?? [])
    } catch {
      toast.error("خطا در دریافت مقالات")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/set-state-in-effect

  const filtered = useMemo(() => {
    if (!search.trim()) return articles
    const q = search.trim().toLowerCase()
    return articles.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.author.toLowerCase().includes(q)
    )
  }, [articles, search])

  function openCreate() {
    setForm({ ...EMPTY_FORM, date: new Date().toLocaleDateString("fa-IR") })
    setFormOpen(true)
  }

  function openEdit(article: AdminBlogArticle) {
    setForm({
      id: article.id,
      slug: article.slug,
      title: article.title,
      excerpt: article.excerpt,
      content: article.content,
      category: article.category,
      author: article.author,
      authorRole: article.authorRole,
      date: article.date || "",
      readTime: String(article.readTime),
      icon: article.icon,
      color: article.color,
      tags: article.tags.join(", "),
      images: (article.images ?? []).join(", "),
    })
    setFormOpen(true)
  }

  async function handleSave() {
    if (!form.title || !form.slug) {
      toast.error("عنوان و شناسه (slug) الزامی هستند")
      return
    }
    setSaving(true)
    try {
      const url = form.id ? `/api/admin/blog/${form.slug}` : "/api/admin/blog"
      const method = form.id ? "PUT" : "POST"
      const payload = {
        ...form,
        tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
        images: form.images.split(",").map((t) => t.trim()).filter(Boolean),
        date: form.date || new Date().toLocaleDateString("fa-IR"),
        readTime: Number(form.readTime) || 5,
      }
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => null)
        throw new Error(err?.error ?? "خطا در ذخیره")
      }
      toast.success(form.id ? "مقاله به‌روزرسانی شد" : "مقاله ایجاد شد")
      setFormOpen(false)
      setForm({ ...EMPTY_FORM, date: new Date().toLocaleDateString("fa-IR") })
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
      const res = await fetch(`/api/admin/blog/${deleteId}`, { method: "DELETE" })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(data?.error || "خطا در حذف مقاله")
      }
      toast.success("مقاله حذف شد")
      setDeleteId(null)
      load()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "خطا در حذف مقاله")
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <Card className="overflow-hidden border-slate-200 shadow-sm">
        <CardHeader className="border-b bg-slate-50/60 py-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="flex items-center gap-2 text-sm text-slate-700">
              <FileText size={16} className="text-violet-600" />
              مدیریت وبلاگ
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
              <ExcelImport
                endpoint="/api/admin/blog/import"
                templateName="مقالات وبلاگ"
                label="بارگذاری اکسل"
                templateDownloadUrl="/templates/blog-template.xlsx"
              />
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
              <FileText className="mb-2 h-10 w-10 opacity-50" />
              <p className="text-sm">مقاله‌ای یافت نشد</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs">عنوان</TableHead>
                  <TableHead className="text-xs">دسته</TableHead>
                  <TableHead className="text-xs">نویسنده</TableHead>
                  <TableHead className="text-xs">تاریخ</TableHead>
                  <TableHead className="text-xs">مطالعه</TableHead>
                  <TableHead className="text-right text-xs">عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((article) => (
                  <TableRow key={article.id}>
                    <TableCell className="max-w-[260px] text-xs font-medium">
                      <div className="flex items-center gap-2">
                        <div className={cn("rounded-md bg-gradient-to-br p-1.5 text-white", article.color)}>
                          <span className="text-[10px]">{article.icon.charAt(0)}</span>
                        </div>
                        <span className="line-clamp-1">{article.title}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs">
                      <Badge variant="secondary">{article.category}</Badge>
                    </TableCell>
                    <TableCell className="text-xs">{article.author}</TableCell>
                    <TableCell className="text-xs">{toPersianDigits(article.date)}</TableCell>
                    <TableCell className="text-xs">{toPersianDigits(article.readTime)} دقیقه</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/blog/${article.slug}`} target="_blank">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-slate-500 hover:text-emerald-600"
                          >
                            <ExternalLink size={14} />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => openEdit(article)}
                        >
                          <Pencil size={14} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive hover:text-destructive"
                          onClick={() => setDeleteId(article.slug)}
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Create / Edit Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{form.id ? "ویرایش مقاله" : "مقاله جدید"}</DialogTitle>
            <DialogDescription className="text-xs">
              مشخصات مقاله وبلاگ را وارد کنید
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs">عنوان</Label>
                <Input
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  className="text-xs"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs">شناسه (slug)</Label>
                <Input
                  value={form.slug}
                  onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                  className="text-xs"
                  dir="ltr"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs">خلاصه</Label>
              <Textarea
                value={form.excerpt}
                onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))}
                className="text-xs"
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs">متن کامل</Label>
              <Textarea
                value={form.content}
                onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                className="text-xs"
                rows={6}
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label className="text-xs">دسته‌بندی</Label>
                <select
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  className="h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-xs"
                >
                  {BLOG_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label className="text-xs">نویسنده</Label>
                <Input
                  value={form.author}
                  onChange={(e) => setForm((f) => ({ ...f, author: e.target.value }))}
                  className="text-xs"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs">سمت نویسنده</Label>
                <Input
                  value={form.authorRole}
                  onChange={(e) => setForm((f) => ({ ...f, authorRole: e.target.value }))}
                  className="text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label className="text-xs">زمان مطالعه (دقیقه)</Label>
                <Input
                  type="number"
                  value={form.readTime}
                  onChange={(e) => setForm((f) => ({ ...f, readTime: e.target.value }))}
                  className="text-xs"
                />
              </div>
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

            <div className="space-y-2">
              <Label className="text-xs">تگ‌ها (با کاما جدا کنید)</Label>
              <Input
                value={form.tags}
                onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
                placeholder="تکنولوژی، راهنما، خرید"
                className="text-xs"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs">آدرس تصاویر (با کاما جدا کنید)</Label>
              <Input
                value={form.images}
                onChange={(e) => setForm((f) => ({ ...f, images: e.target.value }))}
                placeholder="/images/blog/example.png, /images/vblog/example2.jpg"
                className="text-xs"
                dir="ltr"
              />
              <p className="text-[10px] text-muted-foreground">
                مسیرهای نسبی مثل /images/blog/name.png را وارد کنید
              </p>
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

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-sm">حذف مقاله</AlertDialogTitle>
            <AlertDialogDescription className="text-xs">
              آیا از حذف این مقاله اطمینان دارید؟ این عمل قابل بازگشت نیست.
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
