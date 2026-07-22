"use client"

import { useState, useEffect, useCallback } from "react"
import { toast } from "sonner"
import {
  Mail, Trash2, Search, MessageSquare, CheckCheck, Reply,
  Loader2, Inbox, Send, ChevronDown, ChevronUp, Clock,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Card, CardContent, CardHeader, CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

interface ContactMessage {
  id: string
  name: string
  email: string
  phone: string
  message: string
  createdAt: string
  read: boolean
  reply?: string
  repliedAt?: string
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr)
  return d.toLocaleDateString("fa-IR", {
    year: "numeric", month: "short", day: "numeric",
    hour: "2-digit", minute: "2-digit",
  })
}

export function AdminContactMessages() {
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [unreadCount, setUnreadCount] = useState(0)
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all")
  const [expanded, setExpanded] = useState<string | null>(null)
  const [replyText, setReplyText] = useState("")
  const [sendingReply, setSendingReply] = useState<string | null>(null)

  const loadMessages = useCallback(async () => {
    setLoading(true)
    try {
      const params = filter !== "all" ? `?filter=${filter}` : ""
      const res = await fetch(`/api/admin/contact-messages${params}`)
      const data = await res.json()
      setMessages(data.messages ?? [])
      setUnreadCount(data.unread ?? 0)
    } catch {
      toast.error("خطا در دریافت پیام‌ها")
    } finally {
      setLoading(false)
    }
  }, [filter])

  useEffect(() => {
    const id = setTimeout(() => loadMessages(), 0)
    return () => clearTimeout(id)
  }, [loadMessages])

  const filtered = messages.filter((m) => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.message.toLowerCase().includes(q) ||
      (m.phone && m.phone.includes(q))
    )
  })

  const markAsRead = async (id: string) => {
    try {
      await fetch("/api/admin/contact-messages", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, read: true }),
      })
      setMessages((prev) => prev.map((m) => m.id === id ? { ...m, read: true } : m))
    } catch {
      toast.error("خطا در بروزرسانی")
    }
  }

  const handleReply = async (id: string) => {
    if (!replyText.trim()) return
    setSendingReply(id)
    try {
      const res = await fetch("/api/admin/contact-messages", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, reply: replyText.trim() }),
      })
      if (!res.ok) throw new Error("خطا")
      toast.success("پاسخ با موفقیت ثبت شد")
      setReplyText("")
      loadMessages()
    } catch {
      toast.error("خطا در ارسال پاسخ")
    } finally {
      setSendingReply(null)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("آیا از حذف این پیام اطمینان دارید؟")) return
    try {
      const res = await fetch("/api/admin/contact-messages", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      })
      if (!res.ok) throw new Error("خطا")
      toast.success("پیام حذف شد")
      setMessages((prev) => prev.filter((m) => m.id !== id))
    } catch {
      toast.error("خطا در حذف پیام")
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <Card className="overflow-hidden border-slate-200 shadow-sm">
        <CardHeader className="border-b bg-slate-50/60 py-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="flex items-center gap-2 text-sm text-slate-700">
              <Mail size={16} className="text-violet-600" />
              پیام‌های دریافتی
              {unreadCount > 0 && (
                <Badge variant="destructive" className="text-[10px]">
                  {unreadCount} مورد جدید
                </Badge>
              )}
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-[10px]">
                {messages.length} پیام
              </Badge>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="جستجو در پیام‌ها..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9 pr-9 text-sm"
          />
        </div>
        <div className="flex gap-1">
          {(["all", "unread", "read"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                filter === f
                  ? "bg-violet-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200",
              )}
            >
              {f === "all" ? "همه" : f === "unread" ? "خوانده‌نشده" : "خوانده‌شده"}
            </button>
          ))}
        </div>
      </div>

      {/* Messages List */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-lg" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="border-dashed border-slate-300">
          <CardContent className="flex flex-col items-center gap-3 py-16">
            <Inbox size={40} className="text-slate-300" />
            <p className="text-sm text-slate-500">هیچ پیامی یافت نشد</p>
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map((msg) => (
            <Card
              key={msg.id}
              className={cn(
                "overflow-hidden border transition-all",
                !msg.read ? "border-violet-200 bg-violet-50/20" : "border-slate-200",
              )}
            >
              <div
                className="flex cursor-pointer items-center gap-3 p-3"
                onClick={() => {
                  setExpanded(expanded === msg.id ? null : msg.id)
                  if (!msg.read) markAsRead(msg.id)
                }}
              >
                <div className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white",
                  !msg.read ? "bg-violet-600" : "bg-slate-400",
                )}>
                  {msg.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={cn(
                      "text-sm",
                      !msg.read ? "font-semibold text-slate-800" : "font-medium text-slate-600",
                    )}>
                      {msg.name}
                    </span>
                    {!msg.read && <span className="h-2 w-2 rounded-full bg-violet-600" />}
                  </div>
                  <p className="truncate text-xs text-slate-500">{msg.message}</p>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-slate-400 whitespace-nowrap">
                  {msg.reply && <Badge variant="outline" className="text-[9px]">پاسخ داده شده</Badge>}
                  <span>{formatDate(msg.createdAt)}</span>
                  {expanded === msg.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </div>
              </div>

              {/* Expanded Detail */}
              {expanded === msg.id && (
                <div className="border-t border-slate-200 p-4">
                  <div className="mb-3 grid grid-cols-1 gap-2 text-sm sm:grid-cols-3">
                    <div>
                      <span className="text-[10px] font-medium text-slate-500">نام:</span>
                      <p className="text-slate-700">{msg.name}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-medium text-slate-500">ایمیل:</span>
                      <p className="text-slate-700" dir="ltr">{msg.email}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-medium text-slate-500">تلفن:</span>
                      <p className="text-slate-700" dir="ltr">{msg.phone || "-"}</p>
                    </div>
                  </div>

                  <div className="mb-3 rounded-lg bg-slate-50 p-3">
                    <p className="text-xs font-medium text-slate-500 mb-1">پیام:</p>
                    <p className="text-sm text-slate-700 whitespace-pre-wrap">{msg.message}</p>
                  </div>

                  {/* Existing reply */}
                  {msg.reply && (
                    <div className="mb-3 rounded-lg bg-green-50 p-3">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-green-700 mb-1">
                        <Reply size={12} />
                        پاسخ شما ({msg.repliedAt ? formatDate(msg.repliedAt) : ""})
                      </div>
                      <p className="text-sm text-green-800 whitespace-pre-wrap">{msg.reply}</p>
                    </div>
                  )}

                  {/* Reply form */}
                  <div className="flex flex-col gap-2">
                    <Label className="text-xs text-slate-500">پاسخ به {msg.name}:</Label>
                    <Textarea
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="متن پاسخ خود را وارد کنید..."
                      rows={2}
                      className="text-sm"
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleReply(msg.id)}
                        disabled={!replyText.trim() || sendingReply === msg.id}
                      >
                        {sendingReply === msg.id ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <Send size={14} />
                        )}
                        ارسال پاسخ
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDelete(msg.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 size={14} />
                        حذف
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
