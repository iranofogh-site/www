"use client"

import * as React from "react"
import { motion } from "framer-motion"
import {
  GitCompareArrows,
  Trash2,
  X,
  Star,
  ArrowLeft,
  RotateCcw,
  Table2,
  Package,
  Tag,
  Layers,
  DollarSign,
  BarChart3,
  Warehouse,
  FileText,
  Printer,
  Share2,
} from "lucide-react"
import { toast } from "sonner"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ProductVisual } from "@/components/product-visual"
import { useCompareStore } from "@/store/compare-store"
import { useUIStore } from "@/store/ui-store"
import { formatPrice, toPersianDigits, cn } from "@/lib/utils"
import type { CategoryId } from "@/lib/types"

export function CompareDrawer() {
  const open = useUIStore((s) => s.compareOpen)
  const setOpen = useUIStore((s) => s.setCompareOpen)
  const items = useCompareStore((s) => s.items)
  const maxItems = useCompareStore((s) => s.maxItems)
  const removeItem = useCompareStore((s) => s.removeItem)
  const clear = useCompareStore((s) => s.clear)

  const [tableOpen, setTableOpen] = React.useState(false)

  // Union of all spec labels, preserving first-seen order
  const specLabels = React.useMemo(() => {
    const seen = new Set<string>()
    const out: string[] = []
    items.forEach((i) =>
      i.specs.forEach((s) => {
        if (!seen.has(s.label)) {
          seen.add(s.label)
          out.push(s.label)
        }
      }),
    )
    return out
  }, [items])

  const minPrice =
    items.length > 0 ? Math.min(...items.map((i) => i.price)) : 0
  const maxRating =
    items.length > 0 ? Math.max(...items.map((i) => i.rating)) : 0
  const maxStock =
    items.length > 0 ? Math.max(...items.map((i) => i.stock)) : 0

  // Build a plain-text comparison summary used for share/clipboard export.
  const buildSummary = React.useCallback(() => {
    if (items.length === 0) return "مقایسه محصولات ایران افق | Iran Ofogh: (خالی)"
    const lines = items.map(
      (it, idx) =>
        `${toPersianDigits(idx + 1)}. ${it.name} - ${formatPrice(it.price)}`,
    )
    return `مقایسه محصولات ایران افق | Iran Ofogh:\n${lines.join("\n")}`
  }, [items])

  const handleExportPDF = () => {
    if (items.length === 0) return
    toast.info("PDF در حال آماده‌سازی...", {
      description: "لطفاً چند لحظه صبر کنید",
    })
    setTimeout(() => {
      if (typeof window !== "undefined") window.print()
    }, 1000)
  }

  const handlePrint = () => {
    if (items.length === 0) return
    if (typeof window !== "undefined") window.print()
  }

  const handleShare = async () => {
    if (items.length === 0) return
    const text = buildSummary()
    const nav =
      typeof navigator !== "undefined" ? navigator : undefined
    if (nav && typeof nav.share === "function") {
      try {
        await nav.share({
          title: "مقایسه محصولات ایران افق | Iran Ofogh",
          text,
        })
      } catch {
        // user dismissed — ignore
      }
      return
    }
    // Fallback: copy to clipboard
    try {
      if (nav && nav.clipboard && typeof nav.clipboard.writeText === "function") {
        await nav.clipboard.writeText(text)
        toast.success("خلاصه مقایسه در کلیپ‌بورد کپی شد")
      } else {
        // Last-resort fallback for older browsers
        const ta = document.createElement("textarea")
        ta.value = text
        ta.style.position = "fixed"
        ta.style.opacity = "0"
        document.body.appendChild(ta)
        ta.select()
        document.execCommand("copy")
        document.body.removeChild(ta)
        toast.success("خلاصه مقایسه در کلیپ‌بورد کپی شد")
      }
    } catch {
      toast.error("امکان اشتراک‌گذاری وجود ندارد")
    }
  }

  return (
    <>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="left"
          className="flex w-full flex-col gap-0 p-0 shadow-xl [&>button:last-child]:hidden sm:max-w-3xl"
        >
          <SheetHeader className="flex flex-row items-center justify-between gap-2 border-b border-slate-100 bg-gradient-to-l from-purple-50 to-violet-50/40 px-4 py-3.5">
            <SheetTitle className="flex items-center gap-2 text-base font-bold text-slate-900">
              <span className="grid size-9 place-items-center rounded-xl bg-primary/10 text-primary">
                <GitCompareArrows className="size-5" />
              </span>
              مقایسه محصولات
              {items.length > 0 && (
                <Badge className="bg-primary text-primary-foreground">
                  {toPersianDigits(items.length)} از {toPersianDigits(maxItems)}
                </Badge>
              )}
            </SheetTitle>
            <SheetDescription className="sr-only">
              مقایسه محصولات ایران افق | Iran Ofogh
            </SheetDescription>
            <button
              type="button"
              aria-label="بستن مقایسه"
              onClick={() => setOpen(false)}
              className="grid size-8 shrink-0 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="size-4" />
            </button>
          </SheetHeader>

          {items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
              <div className="grid size-24 place-items-center rounded-full bg-slate-100 text-slate-300">
                <GitCompareArrows className="size-12" />
              </div>
              <div>
                <p className="text-base font-bold text-slate-800">
                  محصولی برای مقایسه وجود ندارد
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  از روی کارت محصولات، آن‌ها را به لیست مقایسه اضافه کنید
                </p>
              </div>
              <Button type="button" onClick={() => setOpen(false)} className="gap-2">
                <ArrowLeft className="size-4" />
                مشاهده محصولات
              </Button>
            </div>
          ) : items.length < 2 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
              <div className="grid size-20 place-items-center rounded-full bg-amber-100 text-amber-500">
                <GitCompareArrows className="size-10" />
              </div>
              <div>
                <p className="text-base font-bold text-slate-800">
                  حداقل ۲ محصول برای مقایسه اضافه کنید
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  اکنون {toPersianDigits(items.length)} محصول در لیست دارید
                </p>
              </div>
              <Button type="button" onClick={() => setOpen(false)} className="gap-2">
                <ArrowLeft className="size-4" />
                افزودن محصول
              </Button>
            </div>
          ) : (
            <>
              <ScrollArea className="flex-1">
                <div className="p-4">
                  <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                    <table className="w-full border-collapse text-sm" dir="rtl">
                      <thead>
                        <tr className="bg-slate-50">
                          <th className="sticky right-0 z-10 w-32 min-w-[8rem] border-b border-l border-slate-200 bg-slate-50 p-3 text-right text-xs font-bold text-slate-500">
                            مشخصه
                          </th>
                          {items.map((item) => {
                            const cheapest = item.price === minPrice
                            return (
                              <th
                                key={item.productId}
                                className="min-w-[12rem] border-b border-l border-slate-200 p-3 text-center align-top last:border-l-0"
                              >
                                <div className="mx-auto mb-2 w-24 overflow-hidden rounded-lg">
                                   <ProductVisual
                                     category={item.category as CategoryId}
                                     brand={item.brand}
                                     name={item.name}
                                     subCategory={item.subCategory}
                                     size="sm"
                                     square
                                   />
                                </div>
                                <p className="line-clamp-2 min-h-[2.5rem] text-xs font-semibold leading-snug text-slate-800">
                                  {item.name}
                                </p>
                                <div className="mt-1.5 flex items-center justify-center gap-1">
                                  <Star className="size-3 fill-amber-400 text-amber-400" />
                                  <span className="text-[11px] font-medium text-slate-600">
                                    {toPersianDigits(item.rating.toFixed(1))}
                                  </span>
                                  <span className="text-[10px] text-slate-400">
                                    ({toPersianDigits(item.reviewCount)})
                                  </span>
                                </div>
                                <div className="mt-1.5 flex items-center justify-center gap-1.5">
                                    <span className="text-xs font-bold text-violet-600">
                                    {formatPrice(item.price)}
                                  </span>
                                  {cheapest && (
                                    <Badge className="bg-violet-600 px-1.5 py-0 text-[9px] text-white">
                                      ارزان‌ترین
                                    </Badge>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  aria-label="حذف از مقایسه"
                                  onClick={() => removeItem(item.productId)}
                                  className="mx-auto mt-2 flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-medium text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-500"
                                >
                                  <Trash2 className="size-3" />
                                  حذف
                                </button>
                              </th>
                            )
                          })}
                        </tr>
                      </thead>
                       <tbody>
                         {specLabels.map((label, idx) => (
                          <motion.tr
                            key={label}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: idx * 0.03 }}
                            className={idx % 2 === 0 ? "bg-white" : "bg-slate-50/40"}
                          >
                            <th className="sticky right-0 z-10 w-32 min-w-[8rem] border-b border-l border-slate-200 p-3 text-right text-[11px] font-semibold text-slate-600">
                              {label}
                            </th>
                          {items.map((item) => {
                              const spec = item.specs.find(
                                (s) => s.label === label,
                              )
                              return (
                                <td
                                  key={item.productId}
                                  className="border-b border-l border-slate-200 p-3 text-center text-[11px] text-slate-700 last:border-l-0"
                                >
                                  {spec ? spec.value : "—"}
                                </td>
                              )
                            })}
                          </motion.tr>
                        ))}
                        {/* Features row */}
                        <tr className="bg-violet-50/30">
                          <th className="sticky right-0 z-10 w-32 min-w-[8rem] border-l border-slate-200 bg-violet-50/70 p-3 text-right text-[11px] font-bold text-violet-700">
                            ویژگی‌ها
                          </th>
                           {items.map((item) => (
                            <td
                              key={item.productId}
                              className="border-l border-slate-200 p-3 align-top text-right last:border-l-0"
                            >
                               <ul className="space-y-1">
                                 {item.features.map((f, fi) => (
                                  <li
                                    key={fi}
                                    className="flex items-start gap-1 text-[10px] leading-snug text-slate-600"
                                  >
                                    <span className="mt-0.5 text-violet-500">✓</span>
                                    <span>{f}</span>
                                  </li>
                                ))}
                              </ul>
                            </td>
                          ))}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </ScrollArea>

              <div className="flex flex-wrap gap-2 border-t border-slate-100 bg-slate-50/60 p-4">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    clear()
                    toast.info("لیست مقایسه پاک شد")
                  }}
                  disabled={items.length === 0}
                  className="gap-1.5 text-rose-500 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="size-4" />
                  حذف همه
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleExportPDF}
                  disabled={items.length === 0}
                  className="gap-1.5"
                >
                  <FileText className="size-4" />
                  خروجی PDF
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handlePrint}
                  disabled={items.length === 0}
                  className="gap-1.5"
                >
                  <Printer className="size-4" />
                  چاپ
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleShare}
                  disabled={items.length === 0}
                  className="gap-1.5"
                >
                  <Share2 className="size-4" />
                  اشتراک‌گذاری
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setTableOpen(true)}
                  disabled={items.length === 0}
                  className="gap-1.5"
                >
                  <Table2 className="size-4" />
                  مقایسه جدولی
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    clear()
                    setOpen(false)
                    toast.info("می‌توانید مقایسه جدیدی را شروع کنید")
                  }}
                  disabled={items.length === 0}
                  className="flex-1 gap-2"
                >
                  <RotateCcw className="size-4" />
                  شروع مقایسه مجدد
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Full-screen Table Comparison Dialog */}
      <TableCompareDialog
        open={tableOpen}
        onOpenChange={setTableOpen}
        items={items}
        specLabels={specLabels}
        minPrice={minPrice}
        maxRating={maxRating}
        maxStock={maxStock}
        removeItem={removeItem}
      />
    </>
  )
}

// ---- Table Comparison Dialog ----

interface TableCompareDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  items: ReturnType<typeof useCompareStore.getState>["items"]
  specLabels: string[]
  minPrice: number
  maxRating: number
  maxStock: number
  removeItem: (productId: string) => void
}

// Spec label icon map for visual richness
const specIconMap: Record<string, React.ReactNode> = {
  "وضوح": <Layers className="size-3.5" />,
  "دقت": <Layers className="size-3.5" />,
  "روشنایی": <BarChart3 className="size-3.5" />,
  "توان": <BarChart3 className="size-3.5" />,
  "قیمت": <DollarSign className="size-3.5" />,
  "گارانتی": <Package className="size-3.5" />,
  "ظرفیت": <Package className="size-3.5" />,
  "نوع": <Tag className="size-3.5" />,
  "سوکت": <Layers className="size-3.5" />,
  "هارد": <Warehouse className="size-3.5" />,
  "کانال": <Layers className="size-3.5" />,
}

function TableCompareDialog({
  open,
  onOpenChange,
  items,
  specLabels,
  minPrice,
  maxRating,
  maxStock,
  removeItem,
}: TableCompareDialogProps) {
  if (items.length === 0) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton
        className="max-h-[95vh] w-full max-w-[95vw] gap-0 overflow-hidden p-0"
      >
        <DialogTitle className="sr-only">مقایسه جدولی محصولات</DialogTitle>
        <DialogDescription className="sr-only">
          مقایسه کامل مشخصات محصولات به صورت جدول
        </DialogDescription>

        <div className="flex flex-col" dir="rtl">
          {/* Header */}
          <div className="flex items-center gap-3 border-b bg-gradient-to-l from-violet-50 to-purple-50/40 px-5 py-4">
            <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
              <Table2 className="size-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900">مقایسه جدولی</h2>
              <p className="text-xs text-muted-foreground">
                مقایسه کامل {toPersianDigits(items.length)} محصول
              </p>
            </div>
          </div>

          {/* Table */}
          <ScrollArea className="max-h-[80vh]">
            <div className="p-4">
              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-gradient-to-l from-slate-50 to-slate-100/80">
                      <th className="sticky right-0 z-10 w-36 min-w-[9rem] border-b border-l border-slate-200 bg-slate-50 p-3 text-right text-xs font-bold text-slate-500">
                           مشخصه
                         </th>
                         {items.map((item) => (
                           <th
                             key={item.productId}
                             className="min-w-[14rem] border-b border-l border-slate-200 p-3 text-center last:border-l-0"
                        >
                          <div className="flex flex-col items-center gap-2">
                            <div className="mx-auto w-20 overflow-hidden rounded-lg">
                               <ProductVisual
                                 category={item.category as CategoryId}
                                 brand={item.brand}
                                 name={item.name}
                                 subCategory={item.subCategory}
                                 size="sm"
                                 square
                               />
                            </div>
                            <p className="line-clamp-2 min-h-[2rem] text-xs font-semibold leading-snug text-slate-800">
                              {item.name}
                            </p>
                            <button
                              type="button"
                              aria-label="حذف از مقایسه"
                              onClick={() => removeItem(item.productId)}
                              className="flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-medium text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-500"
                            >
                              <Trash2 className="size-3" />
                              حذف
                            </button>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {/* Brand row */}
                    <TableRow
                      label="برند"
                      icon={<Tag className="size-3.5" />}
                      isOdd
                     >
                       {items.map((item) => (
                        <td
                          key={item.productId}
                          className="border-b border-l border-slate-200 p-3 text-center text-xs font-medium text-slate-800 last:border-l-0"
                        >
                          {item.brand}
                        </td>
                      ))}
                    </TableRow>

                    {/* Category row */}
                    <TableRow label="دسته‌بندی" icon={<Layers className="size-3.5" />}>
                      {items.map((item) => (
                        <td
                          key={item.productId}
                          className="border-b border-l border-slate-200 p-3 text-center text-xs text-slate-700 last:border-l-0"
                        >
                          {item.subCategory}
                        </td>
                      ))}
                    </TableRow>

                    {/* Price row */}
                    <TableRow
                      label="قیمت"
                      icon={<DollarSign className="size-3.5" />}
                      isOdd
                    >
                      {items.map((item) => {
                        const isBest = item.price === minPrice && items.length > 1
                        return (
                          <td
                            key={item.productId}
                            className={cn(
                              "border-b border-l border-slate-200 p-3 text-center text-xs last:border-l-0",
                              isBest
                                ? "font-bold text-violet-700"
                                : "font-medium text-slate-800",
                            )}
                          >
                            <div className="flex flex-col items-center gap-1">
                              <span>{formatPrice(item.price)}</span>
                              {isBest && (
                                <Badge className="bg-violet-600 px-1.5 py-0 text-[9px] text-white">
                                  ارزان‌ترین
                                </Badge>
                              )}
                            </div>
                          </td>
                        )
                      })}
                    </TableRow>

                    {/* Rating row */}
                    <TableRow
                      label="امتیاز"
                      icon={<Star className="size-3.5" />}
                    >
                      {items.map((item) => {
                        const isBest =
                          item.rating === maxRating && items.length > 1
                        return (
                          <td
                            key={item.productId}
                            className={cn(
                              "border-b border-l border-slate-200 p-3 text-center text-xs last:border-l-0",
                              isBest
                                ? "font-bold text-violet-700"
                                : "text-slate-700",
                            )}
                          >
                            <div className="flex flex-col items-center gap-1">
                              <div className="flex items-center gap-1">
                                <Star className="size-3 fill-amber-400 text-amber-400" />
                                <span>{toPersianDigits(item.rating.toFixed(1))}</span>
                                <span className="text-slate-400">
                                  ({toPersianDigits(item.reviewCount)})
                                </span>
                              </div>
                              {isBest && (
                                <Badge className="bg-violet-600 px-1.5 py-0 text-[9px] text-white">
                                  بالاترین امتیاز
                                </Badge>
                              )}
                            </div>
                          </td>
                        )
                      })}
                    </TableRow>

                    {/* Stock row */}
                    <TableRow
                      label="موجودی"
                      icon={<Warehouse className="size-3.5" />}
                      isOdd
                    >
                      {items.map((item) => {
                        const isBest =
                          item.stock === maxStock && items.length > 1
                        return (
                          <td
                            key={item.productId}
                            className={cn(
                              "border-b border-l border-slate-200 p-3 text-center text-xs last:border-l-0",
                              isBest
                                ? "font-bold text-violet-700"
                                : "text-slate-700",
                            )}
                          >
                            <div className="flex flex-col items-center gap-1">
                              {item.stock > 0 ? (
                                <span>
                                  {toPersianDigits(item.stock)} عدد
                                </span>
                              ) : (
                                <span className="text-rose-500">ناموجود</span>
                              )}
                              {isBest && item.stock > 0 && (
                                <Badge className="bg-violet-600 px-1.5 py-0 text-[9px] text-white">
                                  بیشترین موجودی
                                </Badge>
                              )}
                            </div>
                          </td>
                        )
                      })}
                    </TableRow>

                    {/* Dynamic spec rows */}
                    {specLabels.map((label, idx) => {
                      const icon = specIconMap[label] || (
                        <Layers className="size-3.5" />
                      )
                      const isOdd = idx % 2 === 0
                      return (
                        <TableRow
                          key={label}
                          label={label}
                          icon={icon}
                          isOdd={isOdd}
                        >
                          {items.map((item) => {
                            const spec = item.specs.find(
                              (s) => s.label === label,
                            )
                            return (
                              <td
                                key={item.productId}
                                className="border-b border-l border-slate-200 p-3 text-center text-xs text-slate-700 last:border-l-0"
                              >
                                {spec ? spec.value : "—"}
                              </td>
                            )
                          })}
                        </TableRow>
                      )
                    })}

                    {/* Features row */}
                    <tr className="bg-violet-50/30">
                      <th className="sticky right-0 z-10 w-36 min-w-[9rem] border-l border-slate-200 bg-violet-50/70 p-3 text-right">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-violet-700">
                          <Package className="size-3.5" />
                          ویژگی‌ها
                        </div>
                      </th>
                      {items.map((item) => (
                        <td
                          key={item.productId}
                          className="border-l border-slate-200 p-3 align-top text-right last:border-l-0"
                         >
                           <ul className="space-y-1">
                             {item.features.map((f, fi) => (
                              <li
                                key={fi}
                                className="flex items-start gap-1 text-[10px] leading-snug text-slate-600"
                              >
                                <span className="mt-0.5 text-violet-500">✓</span>
                                <span>{f}</span>
                              </li>
                            ))}
                          </ul>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// Helper row component
function TableRow({
  label,
  icon,
  isOdd,
  children,
}: {
  label: string
  icon: React.ReactNode
  isOdd?: boolean
  children: React.ReactNode
}) {
  return (
    <motion.tr
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={isOdd ? "bg-white" : "bg-slate-50/40"}
    >
      <th className="sticky right-0 z-10 w-36 min-w-[9rem] border-b border-l border-slate-200 p-3 text-right">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
          <span className="text-slate-400">{icon}</span>
          {label}
        </div>
      </th>
      {children}
    </motion.tr>
  )
}
