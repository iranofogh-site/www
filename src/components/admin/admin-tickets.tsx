"use client"

import { useState, useEffect, useCallback } from "react"
import { toast } from "sonner"
import {
  TicketCheck, Plus, Search, Filter, Send, Paperclip, X,
  Clock, CheckCircle2, AlertCircle, User, UserCheck,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Card, CardContent, CardHeader, CardTitle,
} from "@/components/ui/card"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"

interface TicketMessage {
  id: string
  content: string
  createdAt: string
  authorId: string | null
  authorName: string | null
  isAdmin: boolean
  attachments: string[]
}

interface Ticket {
  id: string
  subject: string
  status: "open" | "in_progress" | "answered" | "closed"
  priority: "low" | "medium" | "high" | "urgent"
  department: string
  createdAt: string
  updatedAt: string
  user: {
    id: string
    name: string | null
    email: string | null
    image: string | null
  } | null
  messages: TicketMessage[]
  unreadCount?: number
}

export function AdminTickets() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [filterPriority, setFilterPriority] = useState<string>("all")
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null)
  const [replyText, setReplyText] = useState("")
  const [sending, setSending] = useState(false)

  const loadTickets = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/tickets")
      const data = await res.json()
      setTickets(data.tickets ?? [])
    } catch {
      toast.error("خطا در دریافت تیکت‌ها")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const id = setTimeout(() => loadTickets(), 0)
    return () => clearTimeout(id)
  }, [loadTickets])

  const loadTicketDetails = useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/admin/tickets?id=${id}`)
      const data = await res.json()
      if (data.ticket) setSelectedTicket(data.ticket)
    } catch {
      toast.error("خطا در دریافت جزئیات تیکت")
    }
  }, [])

  async function updateStatus(id: string, status: string) {
    try {
      const res = await fetch("/api/admin/tickets", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      })
      if (!res.ok) throw new Error((await res.json()).error || "خطا")
      toast.success("وضعیت تیکت به‌روز شد")
      await loadTickets()
      if (selectedTicket?.id === id) {
        setSelectedTicket((prev) => prev ? { ...prev, status: status as Ticket["status"] } : null)
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "خطا")
    }
  }

  async function updatePriority(id: string, priority: string) {
    try {
      const res = await fetch("/api/admin/tickets", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, priority }),
      })
      if (!res.ok) throw new Error((await res.json()).error || "خطا")
      toast.success("اولویت تیکت به‌روز شد")
      await loadTickets()
      if (selectedTicket?.id === id) {
        setSelectedTicket((prev) => prev ? { ...prev, priority: priority as Ticket["priority"] } : null)
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "خطا")
    }
  }

  async function sendReply(ticketId: string) {
    if (!replyText.trim()) return toast.error("متن پاسخ نمی‌تواند خالی باشد")
    setSending(true)
    try {
      const res = await fetch(`/api/admin/tickets/${ticketId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: replyText }),
      })
      if (!res.ok) throw new Error((await res.json()).error || "خطا")
      toast.success("پاسخ ارسال شد")
      setReplyText("")
      await loadTicketDetails(ticketId)
      await loadTickets()
      if (selectedTicket?.status === "open" || selectedTicket?.status === "in_progress") {
        updateStatus(ticketId, "answered")
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "خطا در ارسال پاسخ")
    } finally {
      setSending(false)
    }
  }

  const filteredTickets = tickets.filter((t) => {
    if (filterStatus !== "all" && t.status !== filterStatus) return false
    if (filterPriority !== "all" && t.priority !== filterPriority) return false
    if (search) {
      const q = search.toLowerCase()
      if (t.subject.toLowerCase().includes(q)) return true
      if (t.user?.name?.toLowerCase().includes(q)) return true
      if (t.user?.email?.toLowerCase().includes(q)) return true
      return false
    }
    return true
  })

  const statusIcon = (status: string) => {
    switch (status) {
      case "open": return <AlertCircle size={13} className="text-red-500" />
      case "in_progress": return <Clock size={13} className="text-amber-500" />
      case "answered": return <CheckCircle2 size={13} className="text-blue-500" />
      case "closed": return <CheckCircle2 size={13} className="text-slate-400" />
      default: return null
    }
  }

  const statusLabel = (status: string) => {
    const map: Record<string, { label: string; variant: "outline" | "secondary" | "default" | "destructive" }> = {
      open: { label: "باز", variant: "destructive" },
      in_progress: { label: "در حال بررسی", variant: "default" },
      answered: { label: "پاسخ داده شده", variant: "secondary" },
      closed: { label: "بسته شده", variant: "outline" },
    }
    return map[status] || { label: status, variant: "outline" as const }
  }

  const priorityBadge = (priority: string) => {
    const map: Record<string, { label: string; variant: "outline" | "secondary" | "destructive" | "default" }> = {
      low: { label: "کم", variant: "outline" },
      medium: { label: "متوسط", variant: "secondary" },
      high: { label: "زیاد", variant: "default" },
      urgent: { label: "فوری", variant: "destructive" },
    }
    return map[priority] || { label: priority, variant: "outline" as const }
  }

  if (loading) {
    return (
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="flex items-center justify-center py-16 text-sm text-slate-400">
          در حال بارگذاری...
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Tickets list */}
      <div className="lg:col-span-1">
        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm text-slate-700">
              <TicketCheck size={16} className="text-violet-600" />
              تیکت‌های پشتیبانی
            </CardTitle>
            <div className="space-y-1.5 mt-1">
              <div className="relative">
                <Search size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="جستجو..."
                  className="h-8 w-full pr-8 text-xs"
                />
              </div>
              <div className="flex gap-1.5">
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="h-7 text-[10px] flex-1">
                    <SelectValue placeholder="وضعیت" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">همه</SelectItem>
                    <SelectItem value="open">باز</SelectItem>
                    <SelectItem value="in_progress">در حال بررسی</SelectItem>
                    <SelectItem value="answered">پاسخ داده شده</SelectItem>
                    <SelectItem value="closed">بسته شده</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterPriority} onValueChange={setFilterPriority}>
                  <SelectTrigger className="h-7 text-[10px] flex-1">
                    <SelectValue placeholder="اولویت" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">همه</SelectItem>
                    <SelectItem value="low">کم</SelectItem>
                    <SelectItem value="medium">متوسط</SelectItem>
                    <SelectItem value="high">زیاد</SelectItem>
                    <SelectItem value="urgent">فوری</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-1 max-h-[600px] overflow-y-auto">
            {filteredTickets.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">تیکتی یافت نشد</div>
            ) : (
              filteredTickets.map((ticket) => (
                <button
                  key={ticket.id}
                  type="button"
                  onClick={() => { setSelectedTicket(ticket); loadTicketDetails(ticket.id) }}
                  className={`w-full text-right rounded-lg border p-2.5 transition-colors hover:border-violet-200 ${
                    selectedTicket?.id === ticket.id ? "border-violet-300 bg-violet-50/50" : "bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between gap-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {statusIcon(ticket.status)}
                      <span className="text-xs font-medium truncate">{ticket.subject}</span>
                    </div>
                    <Badge variant={priorityBadge(ticket.priority).variant} className="text-[9px] px-1 py-0">
                      {priorityBadge(ticket.priority).label}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between mt-1.5">
                    <span className="text-[10px] text-slate-400 truncate">
                      {ticket.user?.name || ticket.user?.email || "ناشناس"}
                    </span>
                    <div className="flex items-center gap-1">
                      {ticket.unreadCount && ticket.unreadCount > 0 ? (
                        <Badge variant="destructive" className="text-[9px] px-1 py-0">
                          {ticket.unreadCount}
                        </Badge>
                      ) : null}
                      <span className="text-[9px] text-slate-400">
                        {new Date(ticket.createdAt).toLocaleDateString("fa-IR")}
                      </span>
                    </div>
                  </div>
                </button>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Ticket detail */}
      <div className="lg:col-span-2">
        {selectedTicket ? (
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="flex flex-row items-start justify-between gap-2 flex-wrap border-b pb-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <CardTitle className="text-sm">{selectedTicket.subject}</CardTitle>
                  {statusIcon(selectedTicket.status)}
                </div>
                <div className="flex items-center gap-2 text-[10px] text-slate-500">
                  <User size={11} />
                  <span>{selectedTicket.user?.name || selectedTicket.user?.email || "ناشناس"}</span>
                  <span>•</span>
                  <span>{selectedTicket.department || "عمومی"}</span>
                  <span>•</span>
                  <span>ایجاد: {new Date(selectedTicket.createdAt).toLocaleDateString("fa-IR")}</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <Select
                  value={selectedTicket.status}
                  onValueChange={(v) => updateStatus(selectedTicket.id, v)}
                >
                  <SelectTrigger className="h-7 w-[110px] text-[10px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="open">باز</SelectItem>
                    <SelectItem value="in_progress">در حال بررسی</SelectItem>
                    <SelectItem value="answered">پاسخ داده شده</SelectItem>
                    <SelectItem value="closed">بسته شده</SelectItem>
                  </SelectContent>
                </Select>
                <Select
                  value={selectedTicket.priority}
                  onValueChange={(v) => updatePriority(selectedTicket.id, v)}
                >
                  <SelectTrigger className="h-7 w-[80px] text-[10px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">کم</SelectItem>
                    <SelectItem value="medium">متوسط</SelectItem>
                    <SelectItem value="high">زیاد</SelectItem>
                    <SelectItem value="urgent">فوری</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 pt-4">
              {/* Messages */}
              <div className="space-y-3 max-h-[400px] overflow-y-auto">
                {selectedTicket.messages && selectedTicket.messages.length > 0 ? (
                  selectedTicket.messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex gap-2 ${msg.isAdmin ? "flex-row-reverse" : ""}`}
                    >
                      <Avatar className="size-7 shrink-0 mt-0.5">
                        <AvatarImage src="" />
                        <AvatarFallback className={`text-[10px] ${msg.isAdmin ? "bg-violet-100 text-violet-700" : "bg-slate-100 text-slate-600"}`}>
                          {msg.isAdmin ? <UserCheck size={12} /> : <User size={12} />}
                        </AvatarFallback>
                      </Avatar>
                      <div className={`max-w-[85%] rounded-xl px-3 py-2 text-xs ${
                        msg.isAdmin
                          ? "bg-violet-50 text-violet-800 rounded-tr-sm"
                          : "bg-slate-50 text-slate-700 rounded-tl-sm"
                      }`}>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] font-medium">
                            {msg.isAdmin ? "پشتیبان" : msg.authorName || "کاربر"}
                          </span>
                          <span className="text-[9px] text-slate-400">
                            {new Date(msg.createdAt).toLocaleString("fa-IR")}
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                        {msg.attachments && msg.attachments.length > 0 && (
                          <div className="flex gap-1 mt-1">
                            {msg.attachments.map((att, i) => (
                              <Badge key={i} variant="outline" className="text-[9px] gap-1">
                                <Paperclip size={9} />
                                {att}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-6 text-center text-xs text-slate-400">
                    پیامی وجود ندارد
                  </div>
                )}
              </div>

              {/* Reply box */}
              <div className="border-t pt-3 space-y-2">
                <Textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="text-xs min-h-[80px]"
                  placeholder="پاسخ خود را بنویسید..."
                />
                <div className="flex items-center justify-between">
                  <div className="text-[10px] text-slate-400">
                    {selectedTicket.messages?.length || 0} پیام
                  </div>
                  <div className="flex gap-2">
                    {selectedTicket.status !== "closed" && (
                      <Button
                        size="sm"
                        onClick={() => sendReply(selectedTicket.id)}
                        disabled={sending || !replyText.trim()}
                        className="gap-1.5 text-xs"
                      >
                        {sending ? "..." : <Send size={12} />}
                        ارسال پاسخ
                      </Button>
                    )}
                    {selectedTicket.status !== "closed" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          sendReply(selectedTicket.id)
                          updateStatus(selectedTicket.id, "closed")
                        }}
                        disabled={sending || !replyText.trim()}
                        className="gap-1.5 text-xs text-slate-500"
                      >
                        <X size={12} />
                        پاسخ و بستن
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-slate-200 shadow-sm h-full">
            <CardContent className="flex flex-col items-center justify-center py-20 text-sm text-slate-400 gap-2">
              <TicketCheck size={32} className="text-slate-200" />
              یک تیکت را برای مشاهده انتخاب کنید
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
