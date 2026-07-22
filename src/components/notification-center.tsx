"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Bell,
  X,
  Trash2,
  CheckCheck,
  BellOff,
  CheckCircle2,
  Info,
  AlertTriangle,
  Gift,
  type LucideIcon,
} from "lucide-react"
import { useNotificationStore, type NotificationItem } from "@/store/notification-store"
import { Icon } from "@/components/icon"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn, toPersianDigits } from "@/lib/utils"

function relativeTime(ts: number): string {
  const diff = Date.now() - ts
  const min = Math.floor(diff / 60000)
  if (min < 1) return "همین حالا"
  if (min < 60) return `${toPersianDigits(min)} دقیقه پیش`
  const hr = Math.floor(min / 60)
  if (hr < 24) return `${toPersianDigits(hr)} ساعت پیش`
  const day = Math.floor(hr / 24)
  if (day < 30) return `${toPersianDigits(day)} روز پیش`
  const month = Math.floor(day / 30)
  if (month < 12) return `${toPersianDigits(month)} ماه پیش`
  return `${toPersianDigits(Math.floor(month / 12))} سال پیش`
}

const typeConfig: Record<
  NotificationItem["type"],
  { icon: LucideIcon; bg: string; text: string }
> = {
  success: { icon: CheckCircle2, bg: "bg-violet-100", text: "text-violet-600" },
  info: { icon: Info, bg: "bg-violet-100", text: "text-violet-600" },
  warning: { icon: AlertTriangle, bg: "bg-amber-100", text: "text-amber-600" },
  offer: { icon: Gift, bg: "bg-rose-100", text: "text-rose-600" },
}

function NotifIcon({ item }: { item: NotificationItem }) {
  const cfg = typeConfig[item.type]
  // Use custom icon if it's a known Icon-map name, otherwise the type default
  if (item.icon) {
    return (
      <div
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-full",
          cfg.bg,
          cfg.text,
        )}
      >
        <Icon name={item.icon} size={18} />
      </div>
    )
  }
  const Cmp = cfg.icon
  return (
    <div
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-full",
        cfg.bg,
        cfg.text,
      )}
    >
      <Cmp size={18} />
    </div>
  )
}

export function NotificationCenter() {
  const isOpen = useNotificationStore((s) => s.isOpen)
  const setOpen = useNotificationStore((s) => s.setOpen)
  const items = useNotificationStore((s) => s.items)
  const unreadCount = useNotificationStore((s) => s.unreadCount)
  const markRead = useNotificationStore((s) => s.markRead)
  const markAllRead = useNotificationStore((s) => s.markAllRead)
  const remove = useNotificationStore((s) => s.remove)
  const clear = useNotificationStore((s) => s.clear)

  const [filter, setFilter] = React.useState<"all" | "unread">("all")
  const filtered = filter === "unread" ? items.filter((n) => !n.read) : items

  React.useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [isOpen, setOpen])

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* invisible backdrop to catch outside clicks */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60]"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          {/* panel */}
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="fixed left-3 top-[72px] z-[70] w-[min(92vw,380px)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl ring-1 ring-black/5"
            dir="rtl"
            role="dialog"
            aria-label="اعلان‌ها"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-l from-violet-50 to-purple-50/40 px-4 py-3">
              <div className="flex items-center gap-2">
                <div className="grid size-8 place-items-center rounded-lg bg-primary/10 text-primary">
                  <Bell className="size-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">اعلان‌ها</p>
                  {unreadCount > 0 ? (
                    <p className="text-[10px] text-slate-500">
                      {toPersianDigits(unreadCount)} مورد خوانده‌نشده
                    </p>
                  ) : (
                    <p className="text-[10px] text-slate-400">همه خوانده شده</p>
                  )}
                </div>
              </div>
              <button
                type="button"
                aria-label="بستن اعلان‌ها"
                onClick={() => setOpen(false)}
                className="grid size-8 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Filter tabs + mark all read */}
            <div className="flex items-center gap-1 border-b border-slate-100 px-3 py-2">
              <button
                type="button"
                onClick={() => setFilter("all")}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                  filter === "all"
                    ? "bg-primary text-primary-foreground"
                    : "text-slate-500 hover:bg-slate-100",
                )}
              >
                همه
              </button>
              <button
                type="button"
                onClick={() => setFilter("unread")}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                  filter === "unread"
                    ? "bg-primary text-primary-foreground"
                    : "text-slate-500 hover:bg-slate-100",
                )}
              >
                خوانده‌نشده
                {unreadCount > 0 && (
                  <span className="mr-1">({toPersianDigits(unreadCount)})</span>
                )}
              </button>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="mr-auto flex items-center gap-1 text-[11px] font-medium text-primary transition-colors hover:underline"
                >
                  <CheckCheck className="size-3.5" />
                  خواندن همه
                </button>
              )}
            </div>

            {/* List */}
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 px-4 py-10 text-center">
                <div className="grid size-16 place-items-center rounded-full bg-slate-100 text-slate-400">
                  <BellOff className="size-8" />
                </div>
                <p className="text-sm font-medium text-slate-600">
                  {filter === "unread"
                    ? "اعلان خوانده‌نشده‌ای وجود ندارد"
                    : "اعلانی برای نمایش وجود ندارد"}
                </p>
              </div>
            ) : (
              <ScrollArea className="max-h-[min(60vh,400px)]">
                <div className="divide-y divide-slate-50">
                  <AnimatePresence initial={false}>
                    {filtered.map((n) => (
                      <motion.div
                        key={n.id}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, x: -30 }}
                        transition={{ duration: 0.2 }}
                        onClick={() => markRead(n.id)}
                        className={cn(
                          "relative flex cursor-pointer gap-3 px-4 py-3 transition-colors hover:bg-slate-50",
                          !n.read && "bg-violet-50/30",
                        )}
                      >
                        {!n.read && (
                          <span className="absolute right-1.5 top-1/2 size-2 -translate-y-1/2 rounded-full bg-primary" />
                        )}
                        <NotifIcon item={n} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-bold text-slate-800">
                              {n.title}
                            </p>
                            <button
                              type="button"
                              aria-label="حذف اعلان"
                              onClick={(e) => {
                                e.stopPropagation()
                                remove(n.id)
                              }}
                              className="shrink-0 text-slate-300 transition-colors hover:text-rose-500"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </div>
                          <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                            {n.message}
                          </p>
                          <p className="mt-1 text-[10px] text-slate-400">
                            {relativeTime(n.createdAt)}
                          </p>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </ScrollArea>
            )}

            {/* Footer */}
            {items.length > 0 && (
              <div className="flex items-center justify-between border-t border-slate-100 px-3 py-2">
                <button
                  type="button"
                  onClick={clear}
                  className="text-[11px] font-medium text-slate-500 transition-colors hover:text-rose-500"
                >
                  پاک کردن همه
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="text-[11px] font-medium text-primary hover:underline"
                >
                  مشاهده همه
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
