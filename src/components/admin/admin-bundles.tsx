"use client"

import { useState, useEffect, useCallback } from "react"
import { Package, Plus, Edit2, Trash2, Search, X, Loader2, CheckCircle2, AlertCircle, GripVertical } from "lucide-react"

// ─── Types ─────────────────────────────────────────────────────────
interface BundleItem {
  id: string
  productId: string
  qty: number
  sortOrder: number
  product: { id: string; name: string; price: number; image: string | null; sku: string | null }
}

interface Bundle {
  id: string
  title: string
  slug: string
  description: string
  discountPct: number
  totalPrice: number
  bundlePrice: number
  image: string | null
  isActive: boolean
  stock: number
  sellCount: number
  categoryId: string | null
  categoryRel: { id: string; name: string } | null
  items: BundleItem[]
  _count: { items: number }
  createdAt: string
  updatedAt: string
}

interface ProductBrief {
  id: string
  name: string
  price: number
  image: string | null
  sku: string | null
}

// ─── Helpers ───────────────────────────────────────────────────────
function formatPrice(toman: number) {
  return toman.toLocaleString("fa-IR") + " تومان"
}

// ─── Component ─────────────────────────────────────────────────────
export function AdminBundles() {
  const [bundles, setBundles] = useState<Bundle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  // Form state
  const [formTitle, setFormTitle] = useState("")
  const [formSlug, setFormSlug] = useState("")
  const [formDesc, setFormDesc] = useState("")
  const [formDiscount, setFormDiscount] = useState(0)
  const [formStock, setFormStock] = useState(0)
  const [formIsActive, setFormIsActive] = useState(true)
  const [formCategoryId, setFormCategoryId] = useState("")
  const [formItems, setFormItems] = useState<{ productId: string; qty: number }[]>([])
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([])
  const [productSearch, setProductSearch] = useState("")
  const [productResults, setProductResults] = useState<ProductBrief[]>([])
  const [searchingProducts, setSearchingProducts] = useState(false)

  // ── Data Fetching ──────────────────────────────────────────────

  const fetchBundles = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const params = new URLSearchParams()
      if (search) params.set("search", search)
      const res = await fetch(`/api/admin/bundles?${params}`)
      if (!res.ok) throw new Error("خطا در دریافت باندل‌ها")
      const data = await res.json()
      setBundles(data.bundles ?? [])
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا")
    } finally {
      setLoading(false)
    }
  }, [search])

  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/categories")
      if (res.ok) {
        const data = await res.json()
        setCategories(data.categories ?? [])
      }
    } catch { /* ignore */ }
  }, [])

  useEffect(() => {
    const id = setTimeout(() => fetchBundles(), 0)
    return () => clearTimeout(id)
  }, [fetchBundles])

  useEffect(() => {
    const id = setTimeout(() => fetchCategories(), 0)
    return () => clearTimeout(id)
  }, [fetchCategories])

  // ── Product Search (for adding items) ──────────────────────────

  const searchProducts = useCallback(async (q: string) => {
    if (!q.trim()) { setProductResults([]); return }
    setSearchingProducts(true)
    try {
      const res = await fetch(`/api/admin/products?search=${encodeURIComponent(q)}&limit=10`)
      if (res.ok) {
        const data = await res.json()
        setProductResults(data.products ?? [])
      }
    } catch { /* ignore */ }
    finally { setSearchingProducts(false) }
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => searchProducts(productSearch), 300)
    return () => clearTimeout(timer)
  }, [productSearch, searchProducts])

  // ── Form ───────────────────────────────────────────────────────

  const resetForm = () => {
    setShowForm(false)
    setEditingId(null)
    setFormTitle("")
    setFormSlug("")
    setFormDesc("")
    setFormDiscount(0)
    setFormStock(0)
    setFormIsActive(true)
    setFormCategoryId("")
    setFormItems([])
    setMessage(null)
  }

  const startEdit = async (bundle: Bundle) => {
    setEditingId(bundle.id)
    setFormTitle(bundle.title)
    setFormSlug(bundle.slug)
    setFormDesc(bundle.description)
    setFormDiscount(bundle.discountPct)
    setFormStock(bundle.stock)
    setFormIsActive(bundle.isActive)
    setFormCategoryId(bundle.categoryId ?? "")
    setFormItems(bundle.items.map(i => ({ productId: i.productId, qty: i.qty })))
    setShowForm(true)
    setMessage(null)
  }

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .trim() || `bundle-${Date.now()}`
  }

  const handleTitleChange = (val: string) => {
    setFormTitle(val)
    if (!editingId) setFormSlug(generateSlug(val))
  }

  const addItemToForm = (product: ProductBrief) => {
    if (formItems.some(i => i.productId === product.id)) return
    setFormItems([...formItems, { productId: product.id, qty: 1 }])
    setProductSearch("")
    setProductResults([])
  }

  const removeItem = (productId: string) => {
    setFormItems(formItems.filter(i => i.productId !== productId))
  }

  const updateItemQty = (productId: string, qty: number) => {
    setFormItems(formItems.map(i => i.productId === productId ? { ...i, qty: Math.max(1, qty) } : i))
  }

  const handleSave = async () => {
    if (!formTitle.trim()) {
      setMessage("❌ عنوان الزامی است")
      return
    }
    if (formItems.length === 0) {
      setMessage("❌ حداقل یک محصول باید به باندل اضافه شود")
      return
    }
    setSaving(true)
    setMessage(null)
    try {
      const body = {
        title: formTitle,
        slug: formSlug || generateSlug(formTitle),
        description: formDesc,
        discountPct: formDiscount,
        stock: formStock,
        isActive: formIsActive,
        categoryId: formCategoryId || null,
        items: formItems,
      }

      let res: Response
      if (editingId) {
        res = await fetch(`/api/admin/bundles/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        })
      } else {
        res = await fetch("/api/admin/bundles", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        })
      }

      const data = await res.json()
      if (res.ok) {
        setMessage(`✅ باندل با موفقیت ${editingId ? "ویرایش" : "ایجاد"} شد`)
        resetForm()
        fetchBundles()
      } else {
        setMessage(`❌ ${data.error || "خطا"}`)
      }
    } catch (err) {
      setMessage(`❌ ${err instanceof Error ? err.message : "خطا"}`)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("آیا از حذف این باندل اطمینان دارید؟")) return
    try {
      const res = await fetch(`/api/admin/bundles/${id}`, { method: "DELETE" })
      if (res.ok) {
        setMessage("✅ باندل با موفقیت حذف شد")
        fetchBundles()
      } else {
        const data = await res.json()
        setMessage(`❌ ${data.error || "خطا"}`)
      }
    } catch (err) {
      setMessage(`❌ ${err instanceof Error ? err.message : "خطا"}`)
    }
  }

  // ── Render ─────────────────────────────────────────────────────

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-100">
            <Package size={20} className="text-emerald-600" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-800">مدیریت باندل‌ها</h2>
            <p className="text-xs text-slate-500">محصولات گروهی با تخفیف ویژه</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => { resetForm(); setShowForm(true) }}
          className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-emerald-700"
        >
          <Plus size={14} />
          باندل جدید
        </button>
      </div>

      {message && (
        <div className="mt-3 flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-xs text-emerald-700">
          <CheckCircle2 size={14} />
          {message}
        </div>
      )}

      {/* ── Search ── */}
      <div className="mt-4 flex items-center gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجوی باندل..."
            className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs outline-none transition-colors focus:border-emerald-400"
          />
        </div>
      </div>

      {/* ── Create/Edit Form ── */}
      {showForm && (
        <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50/50 p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-xs font-bold text-emerald-800">
              {editingId ? "ویرایش باندل" : "باندل جدید"}
            </h3>
            <button type="button" onClick={resetForm} className="text-slate-400 hover:text-slate-600">
              <X size={16} />
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-600">عنوان *</label>
              <input
                type="text"
                value={formTitle}
                onChange={(e) => handleTitleChange(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-emerald-400"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-600">اسلاگ</label>
              <input
                type="text"
                value={formSlug}
                onChange={(e) => setFormSlug(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-emerald-400"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs text-slate-600">توضیحات</label>
              <textarea
                value={formDesc}
                onChange={(e) => setFormDesc(e.target.value)}
                rows={2}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-emerald-400"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-600">درصد تخفیف</label>
              <input
                type="number"
                value={formDiscount}
                onChange={(e) => setFormDiscount(Number(e.target.value))}
                min={0}
                max={100}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-emerald-400"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-600">موجودی</label>
              <input
                type="number"
                value={formStock}
                onChange={(e) => setFormStock(Number(e.target.value))}
                min={0}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-emerald-400"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-600">دسته‌بندی</label>
              <select
                value={formCategoryId}
                onChange={(e) => setFormCategoryId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-emerald-400"
              >
                <option value="">بدون دسته‌بندی</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formIsActive}
                  onChange={(e) => setFormIsActive(e.target.checked)}
                  className="size-4 rounded border-slate-300"
                />
                <span className="text-xs text-slate-600">فعال</span>
              </label>
            </div>
          </div>

          {/* ── Bundle Items ── */}
          <div className="mt-4">
            <div className="mb-2 flex items-center justify-between">
              <h4 className="text-xs font-medium text-slate-600">محصولات موجود در باندل</h4>
            </div>

            {/* Product search to add */}
            <div className="relative mb-3">
              <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="جستجوی محصول برای افزودن..."
                className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs outline-none transition-colors focus:border-emerald-400"
              />
              {productResults.length > 0 && (
                <div className="absolute z-10 mt-1 w-full rounded-lg border border-slate-200 bg-white shadow-lg">
                  {productResults.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => addItemToForm(p)}
                      className="flex w-full items-center gap-2 px-3 py-2 text-right text-xs hover:bg-slate-50"
                    >
                      <span className="font-medium text-slate-800">{p.name}</span>
                      <span className="text-slate-400">({formatPrice(p.price)})</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {formItems.length === 0 ? (
              <p className="py-3 text-center text-xs text-slate-400">محصولی به باندل اضافه نشده است</p>
            ) : (
              <div className="space-y-2">
                {formItems.map((item) => {
                  const product = productResults.find(p => p.id === item.productId)
                  return (
                    <div key={item.productId} className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
                      <GripVertical size={14} className="text-slate-300" />
                      <div className="flex-1 text-xs text-slate-800">
                        {product?.name ?? item.productId}
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="text-xs text-slate-500">تعداد:</label>
                        <input
                          type="number"
                          value={item.qty}
                          onChange={(e) => updateItemQty(item.productId, Number(e.target.value))}
                          min={1}
                          className="w-16 rounded border border-slate-200 px-2 py-1 text-xs text-center"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        className="text-rose-400 hover:text-rose-600"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs text-slate-600 hover:bg-slate-50"
            >
              انصراف
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {saving && <Loader2 size={14} className="animate-spin" />}
              {editingId ? "ویرایش باندل" : "ایجاد باندل"}
            </button>
          </div>
        </div>
      )}

      {/* ── Bundle List ── */}
      {loading ? (
        <div className="mt-4 flex items-center justify-center py-8">
          <Loader2 size={20} className="animate-spin text-slate-400" />
        </div>
      ) : error ? (
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-rose-50 p-3 text-xs text-rose-700">
          <AlertCircle size={14} />
          {error}
        </div>
      ) : bundles.length === 0 ? (
        <div className="mt-4 flex flex-col items-center gap-2 py-8 text-slate-400">
          <Package size={32} />
          <p className="text-xs">باندلی یافت نشد</p>
        </div>
      ) : (
        <div className="mt-4 overflow-hidden rounded-lg border border-slate-200">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-3 py-2 text-right font-medium text-slate-600">عنوان</th>
                <th className="px-3 py-2 text-right font-medium text-slate-600">محصولات</th>
                <th className="px-3 py-2 text-right font-medium text-slate-600">قیمت کل</th>
                <th className="px-3 py-2 text-right font-medium text-slate-600">قیمت باندل</th>
                <th className="px-3 py-2 text-right font-medium text-slate-600">تخفیف</th>
                <th className="px-3 py-2 text-right font-medium text-slate-600">وضعیت</th>
                <th className="px-3 py-2 text-right font-medium text-slate-600">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bundles.map((bundle) => (
                <tr key={bundle.id} className="hover:bg-slate-50">
                  <td className="px-3 py-2">
                    <div className="font-medium text-slate-800">{bundle.title}</div>
                  </td>
                  <td className="px-3 py-2 text-slate-600">{bundle._count.items} قلم</td>
                  <td className="px-3 py-2 text-slate-600">{formatPrice(bundle.totalPrice)}</td>
                  <td className="px-3 py-2 font-medium text-emerald-700">{formatPrice(bundle.bundlePrice)}</td>
                  <td className="px-3 py-2 text-rose-600">{bundle.discountPct}%</td>
                  <td className="px-3 py-2">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                      bundle.isActive ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
                    }`}>
                      {bundle.isActive ? "فعال" : "غیرفعال"}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => startEdit(bundle)}
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                        title="ویرایش"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(bundle.id)}
                        className="rounded p-1 text-rose-400 hover:bg-rose-50 hover:text-rose-600"
                        title="حذف"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
