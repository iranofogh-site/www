"use client"

/* eslint-disable @next/next/no-img-element */
import { useState, useEffect, useRef, useCallback } from "react"
import { toast } from "sonner"
import {
  Upload, Trash2, Image, Film, FileText, Search, X,
  Loader2, FolderOpen, Download, Check, Copy,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card, CardContent, CardHeader, CardTitle,
} from "@/components/ui/card"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

interface MediaItem {
  id: string
  filename: string
  originalName: string
  url: string
  type: string
  size: number
  width?: number
  height?: number
  alt?: string
  category?: string
  createdAt: string
}

const CATEGORIES = ["عمومی", "محصولات", "وبلاگ", "نمونه‌کار", "اسلایدر", "بنر", "گالری"]

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr)
  return d.toLocaleDateString("fa-IR", { year: "numeric", month: "short", day: "numeric" })
}

function FileIcon({ type, className }: { type: string; className?: string }) {
  if (type.startsWith("image/")) return <Image className={className} aria-hidden />
  if (type.startsWith("video/")) return <Film className={className} />
  return <FileText className={className} />
}

export function AdminMedia() {
  const [items, setItems] = useState<MediaItem[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [search, setSearch] = useState("")
  const [categoryFilter, setCategoryFilter] = useState<string>("")
  const [selected, setSelected] = useState<string[]>([])
  const [previewItem, setPreviewItem] = useState<MediaItem | null>(null)
  const [editingItem, setEditingItem] = useState<MediaItem | null>(null)
  const [editAlt, setEditAlt] = useState("")
  const [editCategory, setEditCategory] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const loadItems = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/media")
      const data = await res.json()
      setItems(data.items ?? [])
    } catch {
      toast.error("خطا در دریافت لیست فایل‌ها")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const id = setTimeout(() => loadItems(), 0)
    return () => clearTimeout(id)
  }, [loadItems])

  const filtered = items.filter((item) => {
    if (search && !item.originalName.toLowerCase().includes(search.toLowerCase())) return false
    if (categoryFilter && item.category !== categoryFilter) return false
    return true
  })

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    setUploading(true)
    let uploaded = 0
    for (const file of Array.from(files)) {
      try {
        const formData = new FormData()
        formData.append("file", file)
        formData.append("alt", file.name.replace(/\.[^/.]+$/, ""))
        formData.append("category", "عمومی")
        const res = await fetch("/api/admin/media", { method: "POST", body: formData })
        if (!res.ok) {
          const err = await res.json().catch(() => null)
          throw new Error(err?.error ?? "خطا در آپلود")
        }
        uploaded++
      } catch (e) {
        toast.error(`خطا در آپلود ${file.name}: ${e instanceof Error ? e.message : "خطا"}`)
      }
    }
    if (uploaded > 0) {
      toast.success(`${uploaded} فایل با موفقیت آپلود شد`)
      loadItems()
    }
    setUploading(false)
  }

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch("/api/admin/media", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      })
      if (!res.ok) throw new Error("خطا در حذف")
      toast.success("فایل حذف شد")
      setItems((prev) => prev.filter((i) => i.id !== id))
      setSelected((prev) => prev.filter((s) => s !== id))
    } catch {
      toast.error("خطا در حذف فایل")
    }
  }

  const handleBulkDelete = async () => {
    if (selected.length === 0) return
    let deleted = 0
    for (const id of selected) {
      try {
        const res = await fetch("/api/admin/media", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id }),
        })
        if (res.ok) deleted++
      } catch { /* skip */ }
    }
    if (deleted > 0) {
      toast.success(`${deleted} فایل حذف شد`)
      loadItems()
    }
    setSelected([])
  }

  const handleSaveEdit = async () => {
    if (!editingItem) return
    try {
      const res = await fetch("/api/admin/media", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editingItem.id, alt: editAlt, category: editCategory }),
      })
      if (!res.ok) throw new Error("خطا در ذخیره")
      toast.success("اطلاعات فایل به‌روزرسانی شد")
      setEditingItem(null)
      loadItems()
    } catch {
      toast.error("خطا در ذخیره اطلاعات")
    }
  }

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(window.location.origin + url)
    toast.success("لینک کپی شد")
  }

  const toggleSelect = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id],
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <Card className="overflow-hidden border-slate-200 shadow-sm">
        <CardHeader className="border-b bg-slate-50/60 py-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="flex items-center gap-2 text-sm text-slate-700">
              <Image size={16} className="text-violet-600" /> {/* eslint-disable-line jsx-a11y/alt-text */}
              کتابخانه رسانه
              <Badge variant="secondary" className="text-[10px] font-normal">
                {items.length} فایل
              </Badge>
            </CardTitle>
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/gif,image/webp,image/avif,application/pdf,video/mp4,video/webm"
                className="hidden"
                onChange={(e) => handleUpload(e.target.files)}
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                {uploading ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Upload size={14} />
                )}
                آپلود
              </Button>
              {selected.length > 0 && (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleBulkDelete}
                >
                  <Trash2 size={14} />
                  حذف {selected.length} مورد
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="جستجوی فایل‌ها..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9 pr-9 text-sm"
          />
        </div>
        <div className="flex flex-wrap gap-1">
          <button
            onClick={() => setCategoryFilter("")}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              !categoryFilter
                ? "bg-violet-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200",
            )}
          >
            همه
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat === categoryFilter ? "" : cat)}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                categoryFilter === cat
                  ? "bg-violet-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200",
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <Skeleton key={i} className="aspect-square w-full rounded-lg" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="border-dashed border-slate-300">
          <CardContent className="flex flex-col items-center gap-3 py-16">
            <Upload size={40} className="text-slate-300" />
            <p className="text-sm text-slate-500">
              {search || categoryFilter ? "فایلی با این مشخصات یافت نشد" : "هیچ فایلی آپلود نشده است"}
            </p>
            {!search && !categoryFilter && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={14} />
                اولین فایل را آپلود کنید
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {filtered.map((item) => (
            <div
              key={item.id}
              className={cn(
                "group relative flex cursor-pointer flex-col overflow-hidden rounded-lg border bg-white transition-all hover:shadow-md",
                selected.includes(item.id) && "ring-2 ring-violet-500 ring-offset-2",
              )}
              onClick={() => toggleSelect(item.id)}
              onDoubleClick={() => setPreviewItem(item)}
            >
              {/* Thumbnail */}
              <div className="relative flex aspect-square items-center justify-center bg-slate-50">
                {item.type.startsWith("image/") ? (
                  <img
                    src={item.url}
                    alt={item.alt || item.originalName}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <FileIcon type={item.type} className="h-10 w-10 text-slate-400" />
                )}
                {/* Selection check */}
                <div
                  className={cn(
                    "absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full border-2 bg-white transition-all",
                    selected.includes(item.id)
                      ? "border-violet-600 bg-violet-600"
                      : "border-slate-300 opacity-0 group-hover:opacity-100",
                  )}
                >
                  {selected.includes(item.id) && (
                    <Check size={10} className="text-white" />
                  )}
                </div>
                {/* Actions overlay */}
                <div className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-center gap-1 bg-gradient-to-t from-black/70 to-transparent p-2 opacity-0 transition-all group-hover:translate-y-0 group-hover:opacity-100">
                  <button
                    onClick={(e) => { e.stopPropagation(); setPreviewItem(item) }}
                    className="rounded p-1 text-white hover:bg-white/20"
                    title="پیش‌نمایش"
                  >
                    <FolderOpen size={14} />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); copyUrl(item.url) }}
                    className="rounded p-1 text-white hover:bg-white/20"
                    title="کپی لینک"
                  >
                    <Copy size={14} />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); setEditingItem(item); setEditAlt(item.alt || ""); setEditCategory(item.category || "عمومی") }}
                    className="rounded p-1 text-white hover:bg-white/20"
                    title="ویرایش"
                  >
                    <Download size={14} />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); if (confirm("آیا از حذف این فایل اطمینان دارید؟")) handleDelete(item.id) }}
                    className="rounded p-1 text-red-300 hover:bg-white/20 hover:text-red-200"
                    title="حذف"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {/* Info */}
              <div className="flex flex-col gap-0.5 p-2">
                <p className="truncate text-xs font-medium text-slate-700" title={item.originalName}>
                  {item.originalName}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400">{formatSize(item.size)}</span>
                  {item.width && item.height && (
                    <span className="text-[10px] text-slate-400" dir="ltr">
                      {item.width}×{item.height}
                    </span>
                  )}
                </div>
                <Badge variant="outline" className="mt-0.5 w-fit text-[9px]">
                  {item.category || "عمومی"}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Preview Dialog */}
      {previewItem && (
        <Dialog open onOpenChange={() => setPreviewItem(null)}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-sm">
                <FileIcon type={previewItem.type} className="h-5 w-5" />
                {previewItem.originalName}
              </DialogTitle>
            </DialogHeader>
            <div className="flex flex-col items-center gap-4">
              {previewItem.type.startsWith("image/") ? (
                <img
                  src={previewItem.url}
                  alt={previewItem.alt || previewItem.originalName}
                  className="max-h-[60vh] rounded-lg object-contain"
                />
              ) : previewItem.type.startsWith("video/") ? (
                <video controls className="max-h-[60vh] w-full rounded-lg">
                  <source src={previewItem.url} type={previewItem.type} />
                </video>
              ) : (
                <div className="flex h-40 items-center justify-center text-slate-400">
                  <FileText size={48} />
                </div>
              )}
              <div className="flex w-full flex-wrap gap-4 text-xs text-slate-500">
                <span>نوع: {previewItem.type}</span>
                <span>حجم: {formatSize(previewItem.size)}</span>
                {previewItem.width && previewItem.height && (
                  <span>ابعاد: {previewItem.width}×{previewItem.height}</span>
                )}
                <span>تاریخ: {formatDate(previewItem.createdAt)}</span>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => copyUrl(previewItem.url)}>
                  <Copy size={14} />
                  کپی لینک
                </Button>
                <Button size="sm" onClick={() => { setPreviewItem(null); window.open(previewItem.url, "_blank") }}>
                  <Download size={14} />
                  دانلود
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Edit Dialog */}
      {editingItem && (
        <Dialog open onOpenChange={() => setEditingItem(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-sm">ویرایش اطلاعات فایل</DialogTitle>
            </DialogHeader>
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                {editingItem.type.startsWith("image/") ? (
                  <img src={editingItem.url} alt="" className="h-16 w-16 rounded-lg object-cover" />
                ) : (
                  <FileIcon type={editingItem.type} className="h-16 w-16 text-slate-400" />
                )}
                <div>
                  <p className="text-sm font-medium">{editingItem.originalName}</p>
                  <p className="text-xs text-slate-500">{formatSize(editingItem.size)}</p>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="edit-alt" className="text-xs">متن جایگزین (Alt Text)</Label>
                <Input
                  id="edit-alt"
                  value={editAlt}
                  onChange={(e) => setEditAlt(e.target.value)}
                  className="text-sm"
                  placeholder="توضیح کوتاه برای سئو..."
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="edit-category" className="text-xs">دسته‌بندی</Label>
                <select
                  id="edit-category"
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <Button size="sm" className="flex-1" onClick={handleSaveEdit}>
                  <Check size={14} />
                  ذخیره
                </Button>
                <Button size="sm" variant="outline" className="flex-1" onClick={() => setEditingItem(null)}>
                  <X size={14} />
                  انصراف
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
