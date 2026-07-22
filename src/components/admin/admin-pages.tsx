"use client"

import { useEffect, useState } from "react"
import { Plus, Pencil, Trash2, Save, X, FileText } from "lucide-react"

interface SitePage {
  id: string
  slug: string
  title: string
  content: string
  status: "published" | "draft"
  showInMenu: boolean
  menuOrder: number
  metaTitle: string
  metaDescription: string
  createdAt: string
  updatedAt: string
}

type PageForm = Omit<SitePage, "id" | "createdAt" | "updatedAt">

let CACHED_PAGES: SitePage[] | null = null

const EMPTY = {
  title: "",
  slug: "",
  content: "",
  status: "published" as const,
  showInMenu: false,
  menuOrder: 0,
  metaTitle: "",
  metaDescription: "",
}

export default function AdminPages() {
  const [pages, setPages] = useState<SitePage[]>(CACHED_PAGES ?? [])
  const [loading, setLoading] = useState(!CACHED_PAGES)
  const [editing, setEditing] = useState<SitePage | null>(null)
  const [form, setForm] = useState<PageForm>({ ...EMPTY })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [viewSlug, setViewSlug] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/pages")
      const data = await res.json()
      const list = data.pages || []
      CACHED_PAGES = list
      setPages(list)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (CACHED_PAGES) return
    const id = setTimeout(() => load(), 0)
    return () => clearTimeout(id)
  }, [])

  function openCreate() {
    setError(null)
    setEditing(null)
    setForm({ ...EMPTY })
    setViewSlug(null)
  }

  function openEdit(p: SitePage) {
    setError(null)
    setEditing(p)
    setForm({
      title: p.title,
      slug: p.slug,
      content: p.content,
      status: p.status,
      showInMenu: p.showInMenu,
      menuOrder: p.menuOrder,
      metaTitle: p.metaTitle,
      metaDescription: p.metaDescription,
    })
    setViewSlug(null)
  }

  function preview(slug: string) {
    setViewSlug(slug)
  }

  async function save() {
    setSaving(true)
    setError(null)
    try {
      if (!form.title.trim()) {
        setError("عنوان صفحه الزامی است")
        setSaving(false)
        return
      }
      const res = editing
        ? await fetch(`/api/admin/pages/${editing.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(form),
          })
        : await fetch("/api/admin/pages", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(form),
          })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data?.error || "خطا در ذخیره")
        return
      }
      setEditing(null)
      setForm({ ...EMPTY })
      await load()
    } catch {
      setError("خطا در ارتباط")
    } finally {
      setSaving(false)
    }
  }

  async function remove(p: SitePage) {
    if (!confirm(`حذف صفحه «${p.title}»؟`)) return
    const res = await fetch(`/api/admin/pages/${p.id}`, { method: "DELETE" })
    if (res.ok) await load()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <FileText className="h-5 w-5" /> مدیریت صفحات
        </h2>
        <button
          onClick={openCreate}
          className="flex items-center gap-1 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          <Plus className="h-4 w-4" /> صفحه جدید
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {viewSlug && (
        <div className="rounded-lg border bg-muted/30 p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-medium">پیش‌نمایش: {viewSlug}</span>
            <button onClick={() => setViewSlug(null)} className="text-sm text-primary hover:underline">
              بستن
            </button>
          </div>
          <iframe
            src={`/${viewSlug}`}
            className="h-96 w-full rounded border bg-white"
            title="preview"
          />
        </div>
      )}

      {!viewSlug && (
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="overflow-hidden rounded-xl border">
            {loading ? (
              <div className="p-8 text-center text-sm text-muted-foreground">در حال بارگذاری…</div>
            ) : pages.length === 0 ? (
              <div className="p-8 text-center text-sm text-muted-foreground">
                هنوز صفحه‌ای وجود ندارد.
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-right text-xs text-muted-foreground">
                  <tr>
                    <th className="p-3 font-medium">عنوان</th>
                    <th className="p-3 font-medium">اسلاگ</th>
                    <th className="p-3 font-medium">وضعیت</th>
                    <th className="p-3 font-medium">منو</th>
                    <th className="p-3 font-medium">عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {pages.map((p) => (
                    <tr key={p.id} className="border-t">
                      <td className="p-3 font-medium">{p.title}</td>
                      <td className="p-3 font-mono text-xs text-muted-foreground">/{p.slug}</td>
                      <td className="p-3">
                        <span
                          className={`rounded px-2 py-0.5 text-xs ${
                            p.status === "published"
                              ? "bg-green-100 text-green-700"
                              : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {p.status === "published" ? "منتشر" : "پیش‌نویس"}
                        </span>
                      </td>
                      <td className="p-3">
                        {p.showInMenu ? (
                          <span className="text-green-600">بله</span>
                        ) : (
                          <span className="text-muted-foreground">خیر</span>
                        )}
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => openEdit(p)}
                            title="ویرایش"
                            className="rounded p-1.5 hover:bg-muted"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => preview(p.slug)}
                            title="پیش‌نمایش"
                            className="rounded p-1.5 text-blue-600 hover:bg-blue-50"
                          >
                            نمایش
                          </button>
                          <button
                            onClick={() => remove(p)}
                            title="حذف"
                            className="rounded p-1.5 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {!viewSlug && pages.length === 0 && (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-6 text-center text-xs text-slate-500">
                تاکنون صفحه‌ای ثبت نشده است. از فرم سمت چپ صفحه جدید ایجاد کنید.
              </div>
            )}
          </div>

          <div className="space-y-4 rounded-xl border bg-card p-4">
            <h3 className="font-bold">
              {editing ? `ویرایش: ${editing.title}` : "صفحه جدید"}
            </h3>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">عنوان</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                placeholder="درباره ما"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">اسلاگ (آدرس)</label>
              <input
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="w-full rounded-lg border bg-background px-3 py-2 font-mono text-sm"
                placeholder="about"
                dir="ltr"
              />
              <p className="text-[11px] text-muted-foreground">آدرس صفحه: /{form.slug || "slug"}</p>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">محتوا (HTML)</label>
              <textarea
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                rows={10}
                className="w-full rounded-lg border bg-background px-3 py-2 font-mono text-xs"
                placeholder="<h2>متن صفحه</h2><p>...</p>"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">وضعیت</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as "published" | "draft" })}
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                >
                  <option value="published">منتشر</option>
                  <option value="draft">پیش‌نویس</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">ترتیب منو</label>
                <input
                  type="number"
                  value={form.menuOrder}
                  onChange={(e) => setForm({ ...form, menuOrder: Number(e.target.value) })}
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.showInMenu}
                onChange={(e) => setForm({ ...form, showInMenu: e.target.checked })}
              />
              نمایش در منوی بالای سایت
            </label>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">عنوان سئو (اختیاری)</label>
              <input
                value={form.metaTitle}
                onChange={(e) => setForm({ ...form, metaTitle: e.target.value })}
                className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">توضیحات سئو (اختیاری)</label>
              <textarea
                value={form.metaDescription}
                onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
                rows={2}
                className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button
                onClick={save}
                disabled={saving}
                className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60"
              >
                <Save className="h-4 w-4" /> {saving ? "در حال ذخیره…" : "ذخیره"}
              </button>
              {editing && (
                <button
                  onClick={openCreate}
                  className="flex items-center justify-center gap-1 rounded-lg border px-4 py-2 text-sm hover:bg-muted"
                >
                  <X className="h-4 w-4" /> انصراف
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
