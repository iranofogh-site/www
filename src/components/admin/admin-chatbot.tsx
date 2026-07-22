"use client"

import { useState, useRef, useEffect } from "react"
import { Bot, Send, Loader2, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { formatPrice } from "@/lib/utils"
import type { Product } from "@/lib/types"

interface ChatMessage {
  role: "user" | "bot"
  text: string
}

export function AdminChatBot() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "bot",
      text: "سلام! من دستیار هوشمند مدیریت محصولات هستم. می‌توانم محصولات را ویرایش، قیمت را تغییر دهم یا توضیحات را به‌روز کنم.\n\nدستورات قابل پشتیبانی:\n• ویرایش قیمت: `قیمت [نام محصول] رو به [مبلغ] تومان تغییر بده`\n• ویرایش توضیحات: `توضیحات [نام محصول] رو به روز کن: [متن جدید]`\n• تغییر موجودی: `موجودی [نام محصول] رو به [عدد] تغییر بده`\n• لیست محصولات: `محصولات رو نمایش بده` یا `لیست محصولات`\n• کمک: `راهنما` یا `help`",
    },
  ])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const viewport = scrollRef.current?.querySelector(
      "[data-slot='scroll-area-viewport']"
    ) as HTMLDivElement | null
    if (viewport) {
      viewport.scrollTop = viewport.scrollHeight
    }
  }, [messages])

  const handleSend = async () => {
    const text = input.trim()
    if (!text) return
    setInput("")
    setMessages((prev) => [...prev, { role: "user", text }])
    setLoading(true)

    try {
      const res = await fetch("/api/admin/products")
      const data = await res.json()
      const products: Product[] = data.products ?? []

      const response = await processCommand(text, products)
      setMessages((prev) => [...prev, { role: "bot", text: response }])
    } catch {
      setMessages((prev) => [...prev, { role: "bot", text: "خطا در ارتباط با سرور. لطفاً دوباره تلاش کنید." }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex h-[calc(100vh-12rem)] min-h-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-slate-100 bg-gradient-to-l from-violet-600/10 to-purple-500/5 px-4 py-3">
        <div className="flex size-9 items-center justify-center rounded-lg bg-violet-500/20">
          <Bot size={18} className="text-violet-600" />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-bold text-slate-800">دستیار هوشمند محصولات</span>
          <span className="text-[10px] text-slate-400">قابلیت ویرایش قیمت، توضیحات و موجودی</span>
        </div>
        <Badge variant="outline" className="mr-auto text-[10px] text-violet-600 border-violet-200 bg-violet-50">
          متصل
        </Badge>
      </div>

      {/* Messages */}
      <ScrollArea ref={scrollRef} className="flex-1 p-4">
        <div className="flex flex-col gap-3">
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
              <div className={`flex size-8 shrink-0 items-center justify-center rounded-full ${msg.role === "bot" ? "bg-violet-100 text-violet-600" : "bg-slate-100 text-slate-600"}`}>
                {msg.role === "bot" ? <Bot size={15} /> : <User size={15} />}
              </div>
              <div className={`max-w-[80%] rounded-xl px-3.5 py-2.5 text-sm leading-7 ${msg.role === "bot" ? "bg-slate-50 text-slate-700" : "bg-violet-600 text-white"}`}>
                {msg.text.split("\n").map((line, j) => (
                  <p key={j} className={j > 0 ? "mt-1" : ""}>
                    {line.startsWith("•") ? <span className="block pr-3">{line}</span> : line}
                  </p>
                ))}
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

      {/* Input */}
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
            placeholder="دستور خود را وارد کنید..."
            className="h-10 text-sm"
            disabled={loading}
          />
          <Button type="submit" disabled={loading || !input.trim()} size="icon" className="size-10 shrink-0 bg-violet-600 text-white hover:bg-violet-700">
            <Send size={16} />
          </Button>
        </form>
      </div>
    </div>
  )
}

async function processCommand(text: string, products: Product[]): Promise<string> {
  const lower = text.toLowerCase()

  if (lower === "راهنما" || lower === "help") {
    return `دستورات قابل پشتیبانی:

• **ویرایش قیمت**:
  \`قیمت [نام محصول] رو به [مبلغ] تومان تغییر بده\`

• **ویرایش توضیحات**:
  \`توضیحات [نام محصول] رو به روز کن: [متن جدید]\`

• **تغییر موجودی**:
  \`موجودی [نام محصول] رو به [عدد] تغییر بده\`

• **لیست محصولات**:
  \`محصولات رو نمایش بده\` یا \`لیست محصولات\`

• **کمک**:
  \`راهنما\` یا \`help\``
  }

  if (lower.includes("لیست محصولات") || lower.includes("محصولات رو نمایش") || lower === "محصولات") {
    if (products.length === 0) return "هیچ محصولی یافت نشد."
    const list = products.slice(0, 10).map((p, i) => `${i + 1}. **${p.name}** — ${formatPrice(p.price)} (موجودی: ${p.stock})`).join("\n")
    return `لیست ${products.length} محصول:\n\n${list}${products.length > 10 ? `\n\n... و ${products.length - 10} محصول دیگر` : ""}`
  }

  // Edit price
  const priceMatch = text.match(/قیمت\s+(.+?)\s+رو\s+به\s+(\d[\d,]*)\s+تومان/)
  if (priceMatch) {
    const [, productName, priceStr] = priceMatch
    const price = Number(priceStr.replace(/,/g, ""))
    if (!price || price <= 0) return "مبلغ نامعتبر است."

    const product = findProduct(products, productName.trim())
    if (!product) return `محصولی با نام "${productName.trim()}" یافت نشد.`

    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ price }),
    })
    if (!res.ok) return "خطا در به‌روزرسانی قیمت."
    return `✅ قیمت محصول **${product.name}** از ${formatPrice(product.price)} به ${formatPrice(price)} تغییر یافت.`
  }

  // Edit stock
  const stockMatch = text.match(/(?:موجودی|انبار)\s+(.+?)\s+رو\s+به\s+(\d+)\s*(?:عدد|تا)?\s*(?:تغییر\s*)?(?:بده)?/)
  if (stockMatch) {
    const [, productName, stockStr] = stockMatch
    const stock = Number(stockStr)
    const product = findProduct(products, productName.trim())
    if (!product) return `محصولی با نام "${productName.trim()}" یافت نشد.`

    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock }),
    })
    if (!res.ok) return "خطا در به‌روزرسانی موجودی."
    return `✅ موجودی محصول **${product.name}** به ${stock} عدد تغییر یافت.`
  }

  // Edit description
  const descMatch = text.match(/(?:توضیحات|توضیح)\s+(.+?)\s+رو\s+(?:به\s*روز\s*کن|تغییر\s*بده)\s*[:\s]+(.+)/)
  if (descMatch) {
    const [, productName, newDesc] = descMatch
    const product = findProduct(products, productName.trim())
    if (!product) return `محصولی با نام "${productName.trim()}" یافت نشد.`

    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ shortDesc: newDesc.trim(), description: newDesc.trim() }),
    })
    if (!res.ok) return "خطا در به‌روزرسانی توضیحات."
    return `✅ توضیحات محصول **${product.name}** به‌روزرسانی شد:\n> ${newDesc.trim()}`
  }

  return `متوجه نشدم. لطفاً از دستورات مشخص استفاده کنید.\n\nبرای مشاهده راهنما، \`راهنما\` یا \`help\` را وارد کنید.\n\nمثال:\n\`قیمت پروژکتور اپسون EB-FH52 رو به 40000000 تومان تغییر بده\``
}

function findProduct(products: Product[], query: string) {
  const q = query.toLowerCase()
  return products.find(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.nameEn.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q),
  )
}
