"use client"

import { useState, useEffect, useCallback } from "react"
import { toast } from "sonner"
import {
  Tag, Plus, Trash2, Edit3, Save, X, Loader2, FolderTree, Search,
} from "lucide-react"
import { categories as SEED_CATEGORIES } from "@/data/categories"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  Card, CardContent, CardHeader, CardTitle,
} from "@/components/ui/card"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"

interface Category {
  id: string
  name: string
  slug: string
  description: string
  parentId: string | null
  type: "product" | "blog"
  createdAt: string
  productCount?: number
}

interface TagItem {
  id: string
  name: string
  slug: string
  type: "product" | "blog"
  postCount?: number
}

const FALLBACK_CATEGORIES: Category[] = SEED_CATEGORIES.map((c) => ({
  id: c.id,
  name: c.title,
  slug: c.id,
  description: "",
  parentId: null,
  type: "product",
  createdAt: new Date().toISOString(),
  productCount: 0,
}))

export function AdminCategories({ initialTab = "categories" }: { initialTab?: "categories" | "tags" } = {}) {
  const [activeTab, setActiveTab] = useState<"categories" | "tags">(initialTab)
  const [categories, setCategories] = useState<Category[]>([])
  const [tags, setTags] = useState<TagItem[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [catType, setCatType] = useState<"all" | "product" | "blog">("all")

  // Category form
  const [showCatForm, setShowCatForm] = useState(false)
  const [editingCat, setEditingCat] = useState<Category | null>(null)
  const [catForm, setCatForm] = useState({ name: "", slug: "", description: "", parentId: "", type: "product" as "product" | "blog" })
  const [savingCat, setSavingCat] = useState(false)

  // Tag form
  const [showTagForm, setShowTagForm] = useState(false)
  const [editingTag, setEditingTag] = useState<TagItem | null>(null)
  const [tagForm, setTagForm] = useState({ name: "", slug: "", type: "product" as "product" | "blog" })
  const [savingTag, setSavingTag] = useState(false)

  const loadCategories = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/categories")
      const data = await res.json()
      setCategories(data.categories ?? FALLBACK_CATEGORIES)
    } catch {
      setCategories(FALLBACK_CATEGORIES)
      toast.error("خطا در دریافت دسته‌بندی‌ها")
    }
  }, [])

  const loadTags = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/tags")
      const data = await res.json()
      setTags(data.tags ?? [])
    } catch {
      toast.error("خطا در دریافت برچسب‌ها")
    }
  }, [])

  useEffect(() => {
    const id = setTimeout(() => {
        Promise.all([loadCategories(), loadTags()]).finally(() => setLoading(false))
    }, 0)
    return () => clearTimeout(id)
  }, [loadCategories, loadTags])

  function resetCatForm() {
    setCatForm({ name: "", slug: "", description: "", parentId: "", type: "product" })
    setEditingCat(null)
  }

  function resetTagForm() {
    setTagForm({ name: "", slug: "", type: "product" })
    setEditingTag(null)
  }

  function openEditCat(cat: Category) {
    setCatForm({
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      parentId: cat.parentId || "",
      type: cat.type,
    })
    setEditingCat(cat)
    setShowCatForm(true)
  }

  function openEditTag(tag: TagItem) {
    setTagForm({ name: tag.name, slug: tag.slug, type: tag.type })
    setEditingTag(tag)
    setShowTagForm(true)
  }

  async function saveCategory() {
    if (!catForm.name.trim()) return toast.error("نام دسته‌بندی الزامی است")
    setSavingCat(true)
    try {
      const method = editingCat ? "PUT" : "POST"
      const res = await fetch("/api/admin/categories", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...catForm, id: editingCat?.id, parentId: catForm.parentId || null }),
      })
      if (!res.ok) throw new Error((await res.json()).error || "خطا")
      toast.success(editingCat ? "دسته‌بندی ویرایش شد" : "دسته‌بندی ایجاد شد")
      setShowCatForm(false)
      resetCatForm()
      await loadCategories()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "خطا در ذخیره")
    } finally {
      setSavingCat(false)
    }
  }

  async function saveTag() {
    if (!tagForm.name.trim()) return toast.error("نام برچسب الزامی است")
    setSavingTag(true)
    try {
      const method = editingTag ? "PUT" : "POST"
      const res = await fetch("/api/admin/tags", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...tagForm, id: editingTag?.id }),
      })
      if (!res.ok) throw new Error((await res.json()).error || "خطا")
      toast.success(editingTag ? "برچسب ویرایش شد" : "برچسب ایجاد شد")
      setShowTagForm(false)
      resetTagForm()
      await loadTags()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "خطا در ذخیره")
    } finally {
      setSavingTag(false)
    }
  }

  async function deleteCategory(id: string) {
    if (!window.confirm("آیا از حذف این دسته‌بندی اطمینان دارید؟")) return
    try {
      const res = await fetch(`/api/admin/categories?id=${id}`, { method: "DELETE" })
      if (!res.ok) throw new Error((await res.json()).error || "خطا")
      toast.success("دسته‌بندی حذف شد")
      await loadCategories()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "خطا در حذف")
    }
  }

  async function deleteTag(id: string) {
    if (!window.confirm("آیا از حذف این برچسب اطمینان دارید؟")) return
    try {
      const res = await fetch(`/api/admin/tags?id=${id}`, { method: "DELETE" })
      if (!res.ok) throw new Error((await res.json()).error || "خطا")
      toast.success("برچسب حذف شد")
      await loadTags()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "خطا در حذف")
    }
  }

  const filteredCategories = categories.filter((c) => {
    if (catType !== "all" && c.type !== catType) return false
    if (search && !c.name.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const filteredTags = tags.filter((t) => {
    if (catType !== "all" && t.type !== catType) return false
    if (search && !t.name.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const rootCategories = filteredCategories.filter((c) => !c.parentId)
  const getChildren = (parentId: string) => filteredCategories.filter((c) => c.parentId === parentId)

  if (loading) {
    return (
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="flex items-center justify-center py-16">
          <Loader2 size={24} className="animate-spin text-violet-600" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-slate-200 shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap">
        <CardTitle className="flex items-center gap-2 text-sm text-slate-700">
          <FolderTree size={16} className="text-violet-600" />
          مدیریت دسته‌بندی‌ها و برچسب‌ها
        </CardTitle>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو..."
              className="h-8 w-40 pr-8 text-xs"
            />
          </div>
          <Select value={catType} onValueChange={(v: "all" | "product" | "blog") => setCatType(v)}>
            <SelectTrigger className="h-8 w-28 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">همه</SelectItem>
              <SelectItem value="product">محصولات</SelectItem>
              <SelectItem value="blog">وبلاگ</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {/* Tabs */}
        <div className="mb-4 flex gap-2 border-b pb-2">
          <button
            type="button"
            onClick={() => setActiveTab("categories")}
            className={`px-3 py-1.5 text-xs font-medium rounded-t transition-colors ${
              activeTab === "categories" ? "bg-violet-50 text-violet-700 border-b-2 border-violet-600" : "text-slate-500 hover:text-slate-700"
            }`}
          >
            دسته‌بندی‌ها ({categories.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("tags")}
            className={`px-3 py-1.5 text-xs font-medium rounded-t transition-colors ${
              activeTab === "tags" ? "bg-violet-50 text-violet-700 border-b-2 border-violet-600" : "text-slate-500 hover:text-slate-700"
            }`}
          >
            برچسب‌ها ({tags.length})
          </button>
        </div>

        {activeTab === "categories" && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <Button
                size="sm"
                onClick={() => { resetCatForm(); setShowCatForm(!showCatForm) }}
                className="gap-1.5 text-xs"
              >
                {showCatForm ? <X size={14} /> : <Plus size={14} />}
                {showCatForm ? "بستن" : "دسته‌بندی جدید"}
              </Button>
            </div>

            {showCatForm && (
              <div className="rounded-xl border bg-slate-50/50 p-4 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">نام دسته‌بندی</Label>
                    <Input
                      value={catForm.name}
                      onChange={(e) => setCatForm((p) => ({ ...p, name: e.target.value, slug: editingCat ? p.slug : e.target.value.replace(/\s+/g, "-").toLowerCase() }))}
                      className="h-8 text-xs"
                      placeholder="مثال: ویدئو پروژکتور"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">اسلاگ (Slug)</Label>
                    <Input
                      value={catForm.slug}
                      onChange={(e) => setCatForm((p) => ({ ...p, slug: e.target.value }))}
                      className="h-8 text-xs ltr"
                      placeholder="video-projector"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">دسته والد</Label>
                    <Select
                      value={catForm.parentId}
                      onValueChange={(v) => setCatForm((p) => ({ ...p, parentId: v }))}
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue placeholder="بدون والد" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">بدون والد (دسته اصلی)</SelectItem>
                        {categories.filter((c) => c.type === catForm.type && c.id !== editingCat?.id).map((c) => (
                          <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs">نوع</Label>
                    <Select
                      value={catForm.type}
                      onValueChange={(v: "product" | "blog") => setCatForm((p) => ({ ...p, type: v }))}
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="product">محصولات</SelectItem>
                        <SelectItem value="blog">وبلاگ</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label className="text-xs">توضیحات</Label>
                  <Textarea
                    value={catForm.description}
                    onChange={(e) => setCatForm((p) => ({ ...p, description: e.target.value }))}
                    className="text-xs"
                    rows={2}
                    placeholder="توضیح مختصر درباره این دسته‌بندی"
                  />
                </div>
                <div className="flex gap-2 justify-end">
                  <Button variant="outline" size="sm" onClick={() => { setShowCatForm(false); resetCatForm() }} className="text-xs">
                    انصراف
                  </Button>
                  <Button size="sm" onClick={saveCategory} disabled={savingCat} className="gap-1.5 text-xs">
                    {savingCat && <Loader2 size={12} className="animate-spin" />}
                    <Save size={14} />
                    {editingCat ? "ویرایش" : "ذخیره"}
                  </Button>
                </div>
              </div>
            )}

            {/* Category tree display */}
            <div className="space-y-2">
              {rootCategories.length === 0 ? (
                <div className="rounded-xl border border-dashed p-8 text-center text-sm text-slate-400">
                  هیچ دسته‌بندی یافت نشد
                </div>
              ) : (
                rootCategories.map((cat) => (
                  <div key={cat.id}>
                    <CategoryRow
                      category={cat}
                      level={0}
                      onEdit={openEditCat}
                      onDelete={deleteCategory}
                    />
                    {getChildren(cat.id).map((child) => (
                      <CategoryRow
                        key={child.id}
                        category={child}
                        level={1}
                        onEdit={openEditCat}
                        onDelete={deleteCategory}
                      />
                    ))}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === "tags" && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <Button
                size="sm"
                onClick={() => { resetTagForm(); setShowTagForm(!showTagForm) }}
                className="gap-1.5 text-xs"
              >
                {showTagForm ? <X size={14} /> : <Tag size={14} />}
                {showTagForm ? "بستن" : "برچسب جدید"}
              </Button>
            </div>

            {showTagForm && (
              <div className="rounded-xl border bg-slate-50/50 p-4 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <Label className="text-xs">نام برچسب</Label>
                    <Input
                      value={tagForm.name}
                      onChange={(e) => setTagForm((p) => ({ ...p, name: e.target.value, slug: editingTag ? p.slug : e.target.value.replace(/\s+/g, "-").toLowerCase() }))}
                      className="h-8 text-xs"
                      placeholder="مثال: اپسون"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">اسلاگ</Label>
                    <Input
                      value={tagForm.slug}
                      onChange={(e) => setTagForm((p) => ({ ...p, slug: e.target.value }))}
                      className="h-8 text-xs ltr"
                      placeholder="epson"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">نوع</Label>
                    <Select
                      value={tagForm.type}
                      onValueChange={(v: "product" | "blog") => setTagForm((p) => ({ ...p, type: v }))}
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="product">محصولات</SelectItem>
                        <SelectItem value="blog">وبلاگ</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex gap-2 justify-end">
                  <Button variant="outline" size="sm" onClick={() => { setShowTagForm(false); resetTagForm() }} className="text-xs">
                    انصراف
                  </Button>
                  <Button size="sm" onClick={saveTag} disabled={savingTag} className="gap-1.5 text-xs">
                    {savingTag && <Loader2 size={12} className="animate-spin" />}
                    <Save size={14} />
                    {editingTag ? "ویرایش" : "ذخیره"}
                  </Button>
                </div>
              </div>
            )}

            {/* Tags list */}
            <div className="flex flex-wrap gap-2">
              {filteredTags.length === 0 ? (
                <div className="w-full rounded-xl border border-dashed p-8 text-center text-sm text-slate-400">
                  هیچ برچسبی یافت نشد
                </div>
              ) : (
                filteredTags.map((tag) => (
                  <div
                    key={tag.id}
                    className="group flex items-center gap-2 rounded-full border bg-white px-3 py-1.5 text-xs transition-colors hover:border-violet-200"
                  >
                    <span>{tag.name}</span>
                    <Badge variant="outline" className="text-[10px] px-1 py-0">
                      {tag.type === "product" ? "محصول" : "وبلاگ"}
                    </Badge>
                    {tag.postCount !== undefined && (
                      <span className="text-[10px] text-slate-400">{tag.postCount}</span>
                    )}
                    <button
                      type="button"
                      onClick={() => openEditTag(tag)}
                      className="hidden group-hover:inline-flex size-4 items-center justify-center text-slate-400 hover:text-amber-600"
                      title="ویرایش"
                    >
                      <Edit3 size={11} />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTag(tag.id)}
                      className="hidden group-hover:inline-flex size-4 items-center justify-center text-slate-400 hover:text-rose-600"
                      title="حذف"
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function CategoryRow({
  category,
  level,
  onEdit,
  onDelete,
}: {
  category: Category
  level: number
  onEdit: (c: Category) => void
  onDelete: (id: string) => void
}) {
  return (
    <div
      className="group flex items-center justify-between rounded-lg border bg-white px-3 py-2 transition-colors hover:border-violet-200"
      style={{ marginRight: level * 20 }}
    >
      <div className="flex items-center gap-2">
        <FolderTree size={14} className={category.type === "product" ? "text-emerald-500" : "text-blue-500"} />
        <div>
          <span className="text-sm font-medium">{category.name}</span>
          <span className="mr-2 text-[10px] text-slate-400">/ {category.slug}</span>
          {level === 0 && (
            <Badge variant="outline" className="mr-2 text-[10px] px-1 py-0">
              {category.type === "product" ? "محصول" : "وبلاگ"}
            </Badge>
          )}
          {category.productCount !== undefined && (
            <span className="mr-2 text-[10px] text-slate-400">{category.productCount} مورد</span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          type="button"
          onClick={() => onEdit(category)}
          className="flex size-7 items-center justify-center rounded text-slate-400 hover:bg-amber-50 hover:text-amber-600"
          title="ویرایش"
        >
          <Edit3 size={13} />
        </button>
        <button
          type="button"
          onClick={() => onDelete(category.id)}
          className="flex size-7 items-center justify-center rounded text-slate-400 hover:bg-rose-50 hover:text-rose-600"
          title="حذف"
        >
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  )
}
