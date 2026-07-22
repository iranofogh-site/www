"use client"

import { useState, useEffect, useCallback } from "react"
import { toast } from "sonner"
import {
  MessageSquare, Check, X, Trash2, Reply, ChevronDown, ChevronUp, Search, Filter,
  Star, ThumbsUp, AlertTriangle,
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

interface CommentItem {
  id: string
  content: string
  status: "pending" | "approved" | "spam" | "rejected"
  createdAt: string
  rating?: number
  userId: string | null
  user: {
    name: string | null
    email: string | null
    image: string | null
  } | null
  articleId: string | null
  article?: { title: string } | null
  productId: string | null
  product?: { name: string } | null
  parentId: string | null
  replies?: CommentItem[]
}

export function AdminComments() {
  const [comments, setComments] = useState<CommentItem[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [filterType, setFilterType] = useState<string>("all")
  const [expanded, setExpanded] = useState<Set<string>>(new Set())
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyText, setReplyText] = useState("")
  const [savingReply, setSavingReply] = useState(false)

  const loadComments = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/comments")
      const data = await res.json()
      setComments(data.comments ?? [])
    } catch {
      toast.error("خطا در دریافت نظرات")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const id = setTimeout(() => loadComments(), 0)
    return () => clearTimeout(id)
  }, [loadComments])

  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  async function updateStatus(id: string, status: string) {
    try {
      const res = await fetch("/api/admin/comments", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      })
      if (!res.ok) throw new Error((await res.json()).error || "خطا")
      toast.success("وضعیت نظر به‌روز شد")
      await loadComments()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "خطا")
    }
  }

  async function deleteComment(id: string) {
    if (!window.confirm("آیا از حذف این نظر اطمینان دارید؟")) return
    try {
      const res = await fetch(`/api/admin/comments?id=${id}`, { method: "DELETE" })
      if (!res.ok) throw new Error((await res.json()).error || "خطا")
      toast.success("نظر حذف شد")
      await loadComments()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "خطا در حذف")
    }
  }

  async function submitReply(parentId: string) {
    if (!replyText.trim()) return toast.error("متن پاسخ نمی‌تواند خالی باشد")
    setSavingReply(true)
    try {
      const res = await fetch("/api/admin/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: replyText, parentId }),
      })
      if (!res.ok) throw new Error((await res.json()).error || "خطا")
      toast.success("پاسخ ثبت شد")
      setReplyingTo(null)
      setReplyText("")
      await loadComments()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "خطا در ثبت پاسخ")
    } finally {
      setSavingReply(false)
    }
  }

  const filteredComments = comments.filter((c) => {
    if (filterStatus !== "all" && c.status !== filterStatus) return false
    if (filterType === "product" && !c.productId) return false
    if (filterType === "blog" && !c.articleId) return false
    if (search) {
      const q = search.toLowerCase()
      if (c.content.toLowerCase().includes(q)) return true
      if (c.user?.name?.toLowerCase().includes(q)) return true
      if (c.user?.email?.toLowerCase().includes(q)) return true
      return false
    }
    return true
  })

  const statusBadge = (status: string) => {
    const map: Record<string, { label: string; variant: "outline" | "secondary" | "destructive" | "default" }> = {
      pending: { label: "در انتظار", variant: "outline" },
      approved: { label: "تایید شده", variant: "secondary" },
      spam: { label: "اسپم", variant: "destructive" },
      rejected: { label: "رد شده", variant: "destructive" },
    }
    const s = map[status] || { label: status, variant: "outline" as const }
    return <Badge variant={s.variant}>{s.label}</Badge>
  }

  const typeLabel = (c: CommentItem) => {
    if (c.productId) return { label: `محصول: ${c.product?.name || "—"}`, color: "text-emerald-600" }
    if (c.articleId) return { label: `مقاله: ${c.article?.title || "—"}`, color: "text-blue-600" }
    return { label: "عمومی", color: "text-slate-600" }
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
    <Card className="border-slate-200 shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm text-slate-700">
          <MessageSquare size={16} className="text-violet-600" />
          مدیریت نظرات و دیدگاه‌ها
        </CardTitle>
        <div className="flex flex-wrap items-center gap-2 mt-2">
          <div className="relative">
            <Search size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو در نظرات..."
              className="h-8 w-44 pr-8 text-xs"
            />
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="h-8 w-28 text-xs">
              <Filter size={12} />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">همه وضعیت‌ها</SelectItem>
              <SelectItem value="pending">در انتظار</SelectItem>
              <SelectItem value="approved">تایید شده</SelectItem>
              <SelectItem value="spam">اسپم</SelectItem>
              <SelectItem value="rejected">رد شده</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="h-8 w-28 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">همه نظرات</SelectItem>
              <SelectItem value="product">نظرات محصولات</SelectItem>
              <SelectItem value="blog">نظرات وبلاگ</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {filteredComments.length === 0 ? (
          <div className="rounded-xl border border-dashed p-10 text-center text-sm text-slate-400">
            هیچ نظری یافت نشد
          </div>
        ) : (
          filteredComments.map((comment) => (
            <div
              key={comment.id}
              className={`rounded-xl border p-4 transition-colors ${
                comment.status === "pending" ? "border-amber-200 bg-amber-50/30" :
                comment.status === "spam" ? "border-red-200 bg-red-50/30" : "bg-white"
              }`}
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-2">
                  <Avatar className="size-8">
                    <AvatarImage src={comment.user?.image || ""} />
                    <AvatarFallback className="text-xs bg-slate-100">
                      {comment.user?.name?.charAt(0) || "?"}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{comment.user?.name || "کاربر ناشناس"}</span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(comment.createdAt).toLocaleDateString("fa-IR")}
                      </span>
                    </div>
                    <span className={`text-[10px] ${typeLabel(comment).color}`}>{typeLabel(comment).label}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  {comment.rating && (
                    <div className="flex items-center gap-0.5 text-amber-400" title={`امتیاز: ${comment.rating}`}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} size={10} fill={i < (comment.rating || 0) ? "currentColor" : "none"} />
                      ))}
                    </div>
                  )}
                  {statusBadge(comment.status)}
                </div>
              </div>

              {/* Content */}
              <p className="text-sm text-slate-700 mr-10 mb-2">{comment.content}</p>

              {/* Actions */}
              <div className="flex items-center gap-1 mr-10">
                {comment.status !== "approved" && (
                  <button
                    type="button"
                    onClick={() => updateStatus(comment.id, "approved")}
                    className="flex size-7 items-center justify-center rounded text-slate-400 hover:bg-emerald-50 hover:text-emerald-600"
                    title="تایید"
                  >
                    <Check size={13} />
                  </button>
                )}
                {comment.status !== "pending" && comment.status !== "spam" && (
                  <button
                    type="button"
                    onClick={() => updateStatus(comment.id, "pending")}
                    className="flex size-7 items-center justify-center rounded text-slate-400 hover:bg-amber-50 hover:text-amber-600"
                    title="در انتظار"
                  >
                    <AlertTriangle size={13} />
                  </button>
                )}
                {comment.status !== "spam" && (
                  <button
                    type="button"
                    onClick={() => updateStatus(comment.id, "spam")}
                    className="flex size-7 items-center justify-center rounded text-slate-400 hover:bg-red-50 hover:text-red-600"
                    title="اسپم"
                  >
                    <ThumbsUp size={13} className="rotate-180" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => { setReplyingTo(replyingTo === comment.id ? null : comment.id); setReplyText("") }}
                  className="flex size-7 items-center justify-center rounded text-slate-400 hover:bg-blue-50 hover:text-blue-600"
                  title="پاسخ"
                >
                  <Reply size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => deleteComment(comment.id)}
                  className="flex size-7 items-center justify-center rounded text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  title="حذف"
                >
                  <Trash2 size={13} />
                </button>
                {comment.replies && comment.replies.length > 0 && (
                  <button
                    type="button"
                    onClick={() => toggleExpand(comment.id)}
                    className="flex size-7 items-center justify-center rounded text-slate-400 hover:bg-slate-100"
                    title={expanded.has(comment.id) ? "بستن پاسخ‌ها" : "نمایش پاسخ‌ها"}
                  >
                    {expanded.has(comment.id) ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                    <span className="mr-1 text-[10px]">{comment.replies.length}</span>
                  </button>
                )}
              </div>

              {/* Reply form */}
              {replyingTo === comment.id && (
                <div className="mr-10 mt-3 space-y-2">
                  <Textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    className="text-xs min-h-[60px]"
                    placeholder="متن پاسخ را بنویسید..."
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => submitReply(comment.id)} disabled={savingReply} className="text-xs gap-1">
                      {savingReply ? "..." : <Reply size={12} />}
                      ارسال پاسخ
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setReplyingTo(null)} className="text-xs">
                      لغو
                    </Button>
                  </div>
                </div>
              )}

              {/* Replies */}
              {comment.replies && comment.replies.length > 0 && expanded.has(comment.id) && (
                <div className="mr-6 mt-3 space-y-2 border-r-2 border-slate-100 pr-3">
                  {comment.replies.map((reply) => (
                    <div key={reply.id} className="rounded-lg bg-slate-50 p-3">
                      <div className="flex items-center gap-2 mb-1">
                        <Avatar className="size-6">
                          <AvatarFallback className="text-[10px] bg-slate-200">
                            {reply.user?.name?.charAt(0) || "?"}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-xs font-medium">{reply.user?.name || "ادمین"}</span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(reply.createdAt).toLocaleDateString("fa-IR")}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mr-8">{reply.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}

        {/* Summary */}
        <div className="flex flex-wrap gap-2 pt-2 text-[10px] text-slate-500">
          <span>در انتظار: {comments.filter((c) => c.status === "pending").length}</span>
          <span>|</span>
          <span>تایید شده: {comments.filter((c) => c.status === "approved").length}</span>
          <span>|</span>
          <span>اسپم: {comments.filter((c) => c.status === "spam").length}</span>
          <span>|</span>
          <span>رد شده: {comments.filter((c) => c.status === "rejected").length}</span>
          <span>|</span>
          <span>کل: {comments.length}</span>
        </div>
      </CardContent>
    </Card>
  )
}
