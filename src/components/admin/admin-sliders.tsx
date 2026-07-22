"use client"

/* eslint-disable @next/next/no-img-element */
import { useState, useEffect, useCallback, useRef } from "react"
import { toast } from "sonner"
import {
  Image, Plus, Trash2, Upload, Loader2,
  ChevronUp, ChevronDown,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Card, CardContent, CardHeader, CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

interface SliderItem {
  id: string
  title: string
  subtitle: string
  imageUrl: string
  link: string
  btnText: string
  order: number
  active: boolean
  createdAt: string
}

export function AdminSliders() {
  const [slides, setSlides] = useState<SliderItem[]>([])
  const [loading, setLoading] = useState(true)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [editingSlide, setEditingSlide] = useState<SliderItem | null>(null)
  const [editForm, setEditForm] = useState({
    title: "", subtitle: "", imageUrl: "", link: "", btnText: "",
  })
  const [showAddForm, setShowAddForm] = useState(false)
  const [newSlide, setNewSlide] = useState({
    title: "", subtitle: "", imageUrl: "", link: "", btnText: "بیشتر بدانید",
  })
  const [saving, setSaving] = useState(false)

  const loadSlides = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/sliders")
      const data = await res.json()
      setSlides(data.slides ?? [])
    } catch {
      toast.error("خطا در دریافت اسلایدرها")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const id = setTimeout(() => loadSlides(), 0)
    return () => clearTimeout(id)
  }, [loadSlides])

  const handleUpload = async (file: File, callback: (url: string) => void) => {
    const formData = new FormData()
    formData.append("file", file)
    formData.append("alt", "اسلایدر")
    formData.append("category", "اسلایدر")
    try {
      const res = await fetch("/api/admin/media", { method: "POST", body: formData })
      const data = await res.json()
      if (data.item?.url) {
        callback(data.item.url)
        toast.success("تصویر آپلود شد")
      }
    } catch {
      toast.error("خطا در آپلود تصویر")
    }
  }

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>, callback: (url: string) => void) => {
    const file = e.target.files?.[0]
    if (!file) return
    await handleUpload(file, callback)
    e.target.value = ""
  }

  const handleSaveNew = async () => {
    if (!newSlide.title || !newSlide.imageUrl) {
      toast.error("عنوان و تصویر الزامی است")
      return
    }
    setSaving(true)
    try {
      const res = await fetch("/api/admin/sliders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newSlide),
      })
      if (!res.ok) throw new Error("خطا")
      toast.success("اسلاید جدید اضافه شد")
      setShowAddForm(false)
      setNewSlide({ title: "", subtitle: "", imageUrl: "", link: "", btnText: "بیشتر بدانید" })
      loadSlides()
    } catch {
      toast.error("خطا در ذخیره اسلاید")
    } finally {
      setSaving(false)
    }
  }

  const handleSaveEdit = async () => {
    if (!editingSlide || !editForm.title) return
    setSaving(true)
    try {
      const res = await fetch("/api/admin/sliders", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editingSlide.id, ...editForm }),
      })
      if (!res.ok) throw new Error("خطا")
      toast.success("اسلاید ویرایش شد")
      setEditingSlide(null)
      loadSlides()
    } catch {
      toast.error("خطا در ویرایش اسلاید")
    } finally {
      setSaving(false)
    }
  }

  const toggleActive = async (slide: SliderItem) => {
    try {
      const res = await fetch("/api/admin/sliders", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: slide.id, active: !slide.active }),
      })
      if (!res.ok) throw new Error("خطا")
      setSlides((prev) => prev.map((s) => s.id === slide.id ? { ...s, active: !s.active } : s))
      toast.success(slide.active ? "اسلاید غیرفعال شد" : "اسلاید فعال شد")
    } catch {
      toast.error("خطا در تغییر وضعیت")
    }
  }

  const handleMove = async (index: number, direction: "up" | "down") => {
    const newIndex = direction === "up" ? index - 1 : index + 1
    if (newIndex < 0 || newIndex >= slides.length) return

    const updated = [...slides]
    ;[updated[index], updated[newIndex]] = [updated[newIndex], updated[index]]
    updated.forEach((s, i) => s.order = i)
    setSlides(updated)

    try {
      await fetch("/api/admin/sliders", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reorder: updated.map((s) => ({ id: s.id, order: s.order })) }),
      })
    } catch {
      toast.error("خطا در تغییر ترتیب")
      loadSlides()
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("آیا از حذف این اسلاید اطمینان دارید؟")) return
    try {
      const res = await fetch("/api/admin/sliders", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      })
      if (!res.ok) throw new Error("خطا")
      toast.success("اسلاید حذف شد")
      setSlides((prev) => prev.filter((s) => s.id !== id))
    } catch {
      toast.error("خطا در حذف اسلاید")
    }
  }

  const sorted = [...slides].sort((a, b) => a.order - b.order)

  return (
    <div className="flex flex-col gap-4">
      <Card className="overflow-hidden border-slate-200 shadow-sm">
        <CardHeader className="border-b bg-slate-50/60 py-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="flex items-center gap-2 text-sm text-slate-700">
              <Image size={16} className="text-violet-600" /> {/* eslint-disable-line jsx-a11y/alt-text */}
              مدیریت اسلایدرها
              <Badge variant="secondary" className="text-[10px]">{slides.length} اسلاید</Badge>
            </CardTitle>
            <Button size="sm" onClick={() => setShowAddForm(!showAddForm)}>
              <Plus size={14} />
              اسلاید جدید
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Add Form */}
      {showAddForm && (
        <Card className="border-dashed border-violet-300">
          <CardContent className="p-4">
            <p className="mb-3 text-xs font-medium text-violet-700">اسلاید جدید</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs">عنوان *</Label>
                <Input value={newSlide.title} onChange={(e) => setNewSlide({ ...newSlide, title: e.target.value })} className="text-sm" placeholder="عنوان اسلاید" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs">زیرعنوان</Label>
                <Input value={newSlide.subtitle} onChange={(e) => setNewSlide({ ...newSlide, subtitle: e.target.value })} className="text-sm" placeholder="زیرنویس (اختیاری)" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs">تصویر *</Label>
                <div className="flex gap-2">
                  <Input value={newSlide.imageUrl} onChange={(e) => setNewSlide({ ...newSlide, imageUrl: e.target.value })} className="text-sm flex-1" placeholder="URL یا آپلود" dir="ltr" />
                  <input
                    type="file" accept="image/*" className="hidden"
                    ref={fileInputRef}
                    onChange={(e) => handleImageSelect(e, (url) => setNewSlide({ ...newSlide, imageUrl: url }))}
                  />
                  <Button variant="outline" size="icon" onClick={() => fileInputRef.current?.click()}>
                    <Upload size={14} />
                  </Button>
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs">لینک</Label>
                <Input value={newSlide.link} onChange={(e) => setNewSlide({ ...newSlide, link: e.target.value })} className="text-sm" placeholder="/products/projector" dir="ltr" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs">متن دکمه</Label>
                <Input value={newSlide.btnText} onChange={(e) => setNewSlide({ ...newSlide, btnText: e.target.value })} className="text-sm" />
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <Button size="sm" onClick={handleSaveNew} disabled={saving}>
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                ذخیره
              </Button>
              <Button size="sm" variant="outline" onClick={() => setShowAddForm(false)}>انصراف</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Slides List */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-32 w-full rounded-lg" />)}
        </div>
      ) : sorted.length === 0 ? (
        <Card className="border-dashed border-slate-300">
          <CardContent className="flex flex-col items-center gap-3 py-12">
            <Image size={40} className="text-slate-300" /> {/* eslint-disable-line jsx-a11y/alt-text */}
            <p className="text-sm text-slate-500">هیچ اسلایدی وجود ندارد</p>
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {sorted.map((slide, index) => (
            <Card key={slide.id} className={cn("overflow-hidden border", !slide.active && "opacity-60")}>
              <div className="flex flex-col sm:flex-row">
                {/* Thumbnail */}
                <div className="relative h-32 w-full shrink-0 sm:w-48">
                  <img src={slide.imageUrl} alt={slide.title} className="h-full w-full object-cover" loading="lazy" />
                  <Badge className="absolute right-2 top-2 text-[9px]">
                    {slide.order + 1}
                  </Badge>
                </div>

                {/* Content */}
                <div className="flex flex-1 flex-col gap-1.5 p-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-800">{slide.title}</h3>
                      {slide.subtitle && <p className="text-xs text-slate-500">{slide.subtitle}</p>}
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => handleMove(index, "up")} disabled={index === 0} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-30">
                        <ChevronUp size={14} />
                      </button>
                      <button onClick={() => handleMove(index, "down")} disabled={index === sorted.length - 1} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-30">
                        <ChevronDown size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3 text-[10px] text-slate-400">
                    {slide.link && <span dir="ltr">لینک: {slide.link}</span>}
                    {slide.btnText && <span>دکمه: {slide.btnText}</span>}
                  </div>
                  <div className="mt-auto flex items-center gap-2">
                    <Switch
                      checked={slide.active}
                      onCheckedChange={() => toggleActive(slide)}
                    />
                    <span className="text-[10px] text-slate-500">{slide.active ? "فعال" : "غیرفعال"}</span>
                    <Button
                      size="sm" variant="ghost"
                      className="mr-auto h-7 text-xs text-violet-700 hover:bg-violet-100"
                      onClick={() => {
                        setEditingSlide(slide)
                        setEditForm({
                          title: slide.title,
                          subtitle: slide.subtitle,
                          imageUrl: slide.imageUrl,
                          link: slide.link,
                          btnText: slide.btnText,
                        })
                      }}
                    >
                      ویرایش
                    </Button>
                    <Button
                      size="sm" variant="ghost"
                      className="h-7 text-xs text-red-600 hover:bg-red-50"
                      onClick={() => handleDelete(slide.id)}
                    >
                      <Trash2 size={12} />
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Edit Dialog */}
      {editingSlide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setEditingSlide(null)}>
          <div className="mx-4 w-full max-w-lg rounded-xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="mb-4 text-sm font-semibold text-slate-800">ویرایش اسلاید</h3>
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs">عنوان</Label>
                <Input value={editForm.title} onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} className="text-sm" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs">زیرعنوان</Label>
                <Input value={editForm.subtitle} onChange={(e) => setEditForm({ ...editForm, subtitle: e.target.value })} className="text-sm" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs">تصویر</Label>
                <div className="flex gap-2">
                  <Input value={editForm.imageUrl} onChange={(e) => setEditForm({ ...editForm, imageUrl: e.target.value })} className="text-sm flex-1" dir="ltr" />
                  <Button variant="outline" size="icon" onClick={() => document.getElementById("edit-slider-image")?.click()}>
                    <Upload size={14} />
                  </Button>
                  <input id="edit-slider-image" type="file" accept="image/*" className="hidden"
                    onChange={(e) => handleImageSelect(e, (url) => setEditForm({ ...editForm, imageUrl: url }))} />
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs">لینک</Label>
                <Input value={editForm.link} onChange={(e) => setEditForm({ ...editForm, link: e.target.value })} className="text-sm" dir="ltr" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs">متن دکمه</Label>
                <Input value={editForm.btnText} onChange={(e) => setEditForm({ ...editForm, btnText: e.target.value })} className="text-sm" />
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={handleSaveEdit} disabled={saving}>
                  {saving ? <Loader2 size={14} className="animate-spin" /> : null}
                  ذخیره
                </Button>
                <Button size="sm" variant="outline" onClick={() => setEditingSlide(null)}>انصراف</Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
