"use client"

import { useState, useEffect, useRef } from "react"
import { toast } from "sonner"
import {
  Bot,
  Send,
  Loader2,
  MessageSquare,
  FileText,
  BarChart3,
  Wand2,
  User,
  Copy,
  CheckCheck,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

function AIChatLayout({
  title,
  description,
  initialMessage,
  action,
  placeholder,
}: {
  title: string
  description: string
  initialMessage: string
  action: string
  placeholder: string
}) {
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; text: string }[]>([
    { role: "assistant", text: initialMessage },
  ])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight)
  }, [messages])

  const handleSend = async () => {
    const text = input.trim()
    if (!text || loading) return
    setInput("")
    setMessages((prev) => [...prev, { role: "user", text }])
    setLoading(true)

    try {
      const history = messages.map((m) => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: m.text,
      }))
      history.push({ role: "user", content: text })

      const res = await fetch("/api/admin/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, messages: history }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "خطا")
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: data.reply || data.content || data.message || "پاسخی دریافت نشد" },
      ])
    } catch (err: any) {
      setMessages((prev) => [...prev, { role: "assistant", text: `خطا: ${err.message}` }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-2 border-b border-slate-100 bg-gradient-to-l from-violet-600/10 to-purple-500/5 px-4 py-3">
        <div className="flex size-9 items-center justify-center rounded-lg bg-violet-500/20">
          <Bot size={18} className="text-violet-600" />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-bold text-slate-800">{title}</span>
          <span className="text-[10px] text-slate-400">{description}</span>
        </div>
      </div>

      <ScrollArea className="h-[calc(100vh-320px)]">
        <div className="flex flex-col gap-4 p-4">
          {messages.map((msg, i) => (
            <div key={i} className={cn("flex gap-2.5", msg.role === "user" ? "flex-row-reverse" : "")}>
              <div
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full",
                  msg.role === "assistant" ? "bg-violet-100 text-violet-600" : "bg-slate-100 text-slate-600",
                )}
              >
                {msg.role === "assistant" ? <Bot size={15} /> : <User size={15} />}
              </div>
              <div className="group relative max-w-[85%]">
                <div
                  className={cn(
                    "rounded-xl px-4 py-3 text-sm leading-7",
                    msg.role === "assistant" ? "bg-slate-50 text-slate-700" : "bg-violet-600 text-white",
                  )}
                >
                  {msg.text.split("\n").map((line, j) => (
                    <p key={j} className={j > 0 ? "mt-1" : ""}>
                      {line}
                    </p>
                  ))}
                </div>
                {msg.role === "assistant" && msg.text && (
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(msg.text)
                      setCopied(true)
                      setTimeout(() => setCopied(false), 1500)
                    }}
                    className="absolute -right-8 top-2 rounded p-1 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-slate-100"
                  >
                    {copied ? <CheckCheck size={14} className="text-emerald-600" /> : <Copy size={14} className="text-slate-400" />}
                  </button>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-2.5">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-violet-100 text-violet-600">
                <Bot size={15} />
              </div>
              <div className="rounded-xl bg-slate-50 px-3.5 py-2.5">
                <Loader2 size={16} className="animate-spin text-slate-400" />
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="border-t border-slate-100 p-3">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            handleSend()
          }}
          className="flex items-center gap-2"
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={placeholder}
            className="h-10 text-sm"
            disabled={loading}
          />
          <Button
            type="submit"
            disabled={loading || !input.trim()}
            size="icon"
            className="size-10 shrink-0 bg-violet-600 text-white hover:bg-violet-700"
          >
            <Send size={16} />
          </Button>
        </form>
      </div>
    </Card>
  )
}

export function AdminAI() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800">دستیار هوشمند کسب‌وکار</h2>
          <p className="text-xs text-slate-500">چت با دستیار فروش، تولید محتوا و تحلیل کسب‌وکار</p>
        </div>
        <Badge variant="outline" className="gap-1.5 border-violet-200 bg-violet-50 text-violet-700">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-violet-400 opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-violet-500" />
          </span>
          فعال
        </Badge>
      </div>

      <Tabs defaultValue="chat" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4 bg-slate-100 p-1">
          <TabsTrigger value="chat" className="gap-1.5 text-xs data-[state=active]:bg-white data-[state=active]:text-violet-700">
            <MessageSquare size={14} />
            چت با فروش
          </TabsTrigger>
          <TabsTrigger value="manager" className="gap-1.5 text-xs data-[state=active]:bg-white data-[state=active]:text-violet-700">
            <Bot size={14} />
            دستیار مدیریت
          </TabsTrigger>
          <TabsTrigger value="content" className="gap-1.5 text-xs data-[state=active]:bg-white data-[state=active]:text-violet-700">
            <FileText size={14} />
            تولید محتوا
          </TabsTrigger>
          <TabsTrigger value="insights" className="gap-1.5 text-xs data-[state=active]:bg-white data-[state=active]:text-violet-700">
            <BarChart3 size={14} />
            بینش‌های کسب‌وکار
          </TabsTrigger>
        </TabsList>

        <TabsContent value="chat">
          <AIChatLayout
            title="دستیار فروش محصولات"
            description="پاسخ به سوالات خریداران، مقایسه محصولات و راهنمایی فنی"
            initialMessage="سلام! من دستیار هوشمند فروش محصولات هستم.\n\nمی‌توانم به خریداران در انتخاب بهترین محصول کمک کنم، ویژگی‌ها را مقایسه کنم و پاسخ سوالات فنی را بدهم.\n\nچطور می‌توانم کمک کنم؟"
            action="chat"
            placeholder="سوالات مربوط به فروش و محصولات را بپرسید..."
          />
        </TabsContent>

        <TabsContent value="manager">
          <AIChatLayout
            title="دستیار هوشمند مدیریت"
            description="تحلیل فروش، مدیریت موجودی، طراحی کمپین‌ها و تصمیم‌گیری کسب‌وکار"
            initialMessage="سلام مدیر گرامی! من دستیار هوشمند مدیریت کسب‌وکار شما هستم.\n\nمی‌توانم در تحلیل فروش، مدیریت موجودی، طراحی کمپین‌های بازاریابی و تصمیم‌گیری‌های کسب‌وکار به شما کمک کنم.\n\nچه کمکی از دستم برمی‌آید؟"
            action="manager"
            placeholder="درباره فروش، موجودی، کمپین‌ها و مدیریت کسب‌وکار سوال کنید..."
          />
        </TabsContent>

        <TabsContent value="content">
          <ContentGenerator />
        </TabsContent>

        <TabsContent value="insights">
          <BusinessInsights />
        </TabsContent>
      </Tabs>
    </div>
  )
}

function ContentGenerator() {
  const [type, setType] = useState("blog-post")
  const [topic, setTopic] = useState("")
  const [title, setTitle] = useState("")
  const [keywords, setKeywords] = useState("")
  const [tone, setTone] = useState("حرفه‌ای")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState("")
  const [copied, setCopied] = useState(false)

  const handleGenerate = async () => {
    if (!topic.trim() || !title.trim()) {
      toast.error("موضوع و عنوان الزامی است")
      return
    }
    setLoading(true)
    setResult("")
    try {
      const res = await fetch("/api/admin/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "content",
          type,
          topic: topic.trim(),
          title: title.trim(),
          keywords: keywords.trim(),
          tone,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "خطا")
      setResult(data.content || data.message || data.reply || "محتوایی تولید نشد")
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(result)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="border-slate-200 bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm text-slate-800">
            <Wand2 size={16} className="text-violet-600" />
            تنظیمات تولید محتوا
          </CardTitle>
          <CardDescription className="text-xs text-slate-500">
            با هوش مصنوعی محتوای حرفه‌ای برای وبلاگ، توضیحات محصولات و کمپین‌های بازاریابی تولید کنید.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-slate-600">نوع محتوا</Label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="h-9 rounded-md border border-slate-200 bg-white px-3 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
            >
              <option value="blog-post">مقاله وبلاگ</option>
              <option value="Product-description">توضیحات محصول</option>
              <option value="marketing-copy">متن کمپانی/تبلیغاتی</option>
              <option value="social-post">پست شبکه‌های اجتماعی</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-slate-600">موضوع</Label>
            <Input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="مثلاً: راهنمای خرید دوربین مداربسته" className="text-sm" />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-slate-600">عنوان</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="عنوان نهایی محتوا" className="text-sm" />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-slate-600">کلمات کلیدی (جدا شده با ویرگول)</Label>
            <Input value={keywords} onChange={(e) => setKeywords(e.target.value)} placeholder="دوربین مداربسته، خرید، نصب، قیمت" className="text-sm" />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-slate-600">لحن</Label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="h-9 rounded-md border border-slate-200 bg-white px-3 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
            >
              <option value="professional">حرفه‌ای</option>
              <option value="friendly">دوستانه</option>
              <option value="persuasive">متقاعدکننده</option>
              <option value="informative">آموزشی</option>
            </select>
          </div>

          <Button onClick={handleGenerate} disabled={loading} className="w-full bg-violet-600 text-white hover:bg-violet-700">
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Wand2 size={16} />}
            تولید محتوا
          </Button>
        </CardContent>
      </Card>

      <Card className="border-slate-200 bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center justify-between text-sm text-slate-800">
            <span>نتیجه</span>
            {result && (
              <button type="button" onClick={handleCopy} className="rounded p-1 hover:bg-slate-100">
                {copied ? <CheckCheck size={14} className="text-emerald-600" /> : <Copy size={14} className="text-slate-400" />}
              </button>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[400px]">
            <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-4">
              {result ? (
                <div className="whitespace-pre-wrap text-sm leading-7 text-slate-700">{result}</div>
              ) : (
                <p className="text-xs text-slate-400">محتوای تولیدشده اینجا نمایش داده می‌شود...</p>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  )
}

function BusinessInsights() {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<any>(null)
  const [error, setError] = useState("")

  const fetchInsights = async () => {
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/admin/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "insights" }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "خطا")
      setData(json)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="border-slate-200 bg-white shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm text-slate-800">
          <BarChart3 size={16} className="text-violet-600" />
          تحلیل و بینش کسب‌وکار
        </CardTitle>
        <CardDescription className="text-xs text-slate-500">
          تحلیل خودکار فروش، موجودی، روندهای مصرف‌کننده و پیشنهادهای بهینه‌سازی.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-3">
          <Button onClick={fetchInsights} disabled={loading} className="bg-violet-600 text-white hover:bg-violet-700">
            {loading ? <Loader2 size={16} className="animate-spin" /> : <BarChart3 size={16} />}
            دریافت تحلیل جدید
          </Button>
          {data && <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-emerald-700">به‌روز</Badge>}
        </div>

        {error && <p className="text-sm text-rose-600">{error}</p>}

        {data && (
          <ScrollArea className="h-[400px]">
            <div className="space-y-4">
              {data.insights && (
                <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-4">
                  <h3 className="mb-2 text-sm font-bold text-slate-800">خلاصه تحلیل</h3>
                  <p className="whitespace-pre-wrap text-xs leading-6 text-slate-600">{data.insights}</p>
                </div>
              )}
              {data.recommendations && (
                <div className="rounded-lg border border-amber-100 bg-amber-50/60 p-4">
                  <h3 className="mb-2 text-sm font-bold text-amber-800">پیشنهادات</h3>
                  <p className="whitespace-pre-wrap text-xs leading-6 text-amber-900">{data.recommendations}</p>
                </div>
              )}
              {data.trends && (
                <div className="rounded-lg border border-violet-100 bg-violet-50/60 p-4">
                  <h3 className="mb-2 text-sm font-bold text-violet-800">روندها</h3>
                  <p className="whitespace-pre-wrap text-xs leading-6 text-violet-900">{data.trends}</p>
                </div>
              )}
              {data.raw && (
                <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-4">
                  <h3 className="mb-2 text-sm font-bold text-slate-800"> خام</h3>
                  <pre className="whitespace-pre-wrap text-[10px] leading-5 text-slate-600">{JSON.stringify(data.raw, null, 2)}</pre>
                </div>
              )}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  )
}
