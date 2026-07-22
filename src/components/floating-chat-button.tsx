"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useUIStore } from "@/store/ui-store"
import { Icon } from "@/components/icon"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Loader2, Send, X } from "lucide-react"

interface ChatMsg {
  role: "user" | "assistant"
  content: string
}

const GREETING = "سلام! من «افق» هستم، دستیار هوشمند فروشگاه ایران افق. چطور می‌توانم کمک کنم؟"

export function FloatingChatButton() {
  const chatOpen = useUIStore((s) => s.chatOpen)
  const setChatOpen = useUIStore((s) => s.setChatOpen)

  const [messages, setMessages] = React.useState<ChatMsg[]>([
    { role: "assistant", content: GREETING },
  ])
  const [input, setInput] = React.useState("")
  const [sending, setSending] = React.useState(false)
  const scrollRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, chatOpen])

  const toggleChat = React.useCallback(() => setChatOpen(!chatOpen), [chatOpen, setChatOpen])

  const send = React.useCallback(async () => {
    const text = input.trim()
    if (!text || sending) return

    const userMsg: ChatMsg = { role: "user", content: text }
    const nextMessages = [...messages, userMsg]
    setMessages(nextMessages)
    setInput("")
    setSending(true)

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      })
      const data = await res.json()
      const reply =
        data?.response ||
        "متاسفم، در حال حاضر پاسخ‌گویی ممکن نیست. لطفاً کمی بعد دوباره تلاش کنید."
      setMessages((prev) => [...prev, { role: "assistant", content: reply }])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "خطا در ارتباط با سرور. لطفاً دوباره تلاش کنید یا با پشتیبانی تماس بگیرید.",
        },
      ])
    } finally {
      setSending(false)
    }
  }, [input, messages, sending])

  return (
    <>
      <motion.button
        type="button"
        aria-label="چت آنلاین"
        title="چت با کارشناس"
        onClick={toggleChat}
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        transition={{ duration: 0.2 }}
        className={cn(
          "fixed z-50 flex size-12 items-center justify-center rounded-full",
          "bg-gradient-to-l from-violet-600 to-purple-600 text-white",
          "shadow-lg shadow-violet-500/30 ring-2 ring-white",
          "bottom-24 left-6",
        )}
      >
        <Icon name={chatOpen ? "X" : "Headphones"} size={22} />
      </motion.button>

      <AnimatePresence>
        {chatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className={cn(
              "fixed z-50 flex w-[92vw] max-w-sm flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl",
              "bottom-40 left-6",
            )}
            style={{ height: "min(70vh, 540px)" }}
            dir="rtl"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-gradient-to-l from-violet-600 to-purple-600 px-4 py-3 text-white">
              <div className="flex items-center gap-2">
                <span className="flex size-8 items-center justify-center rounded-full bg-white/20">
                  <Icon name="MessageCircle" size={18} />
                </span>
                <div className="text-right">
                  <p className="text-sm font-semibold leading-tight">چت آنلاین</p>
                  <p className="text-[10px] leading-tight text-white/80">دستیار هوشمند ایران افق</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="بستن چت"
                onClick={() => setChatOpen(false)}
                className="rounded-full p-1 text-white/90 transition-colors hover:bg-white/20"
              >
                <X size={18} />
              </button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex",
                    m.role === "user" ? "justify-start" : "justify-end",
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm",
                      m.role === "user"
                        ? "bg-violet-600 text-white"
                        : "bg-white text-slate-700 shadow-sm ring-1 ring-slate-200",
                    )}
                  >
                    {m.content}
                  </div>
                </div>
              ))}
              {sending && (
                <div className="flex justify-end">
                  <div className="flex items-center gap-2 rounded-2xl bg-white px-3 py-2 text-slate-500 shadow-sm ring-1 ring-slate-200">
                    <Loader2 size={14} className="animate-spin" />
                    <span className="text-xs">در حال نوشتن...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <form
              className="flex items-center gap-2 border-t border-slate-200 bg-white p-3"
              onSubmit={(e) => {
                e.preventDefault()
                send()
              }}
            >
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="پیام خود را بنویسید..."
                className="text-right"
                disabled={sending}
              />
              <Button
                type="submit"
                size="icon"
                disabled={sending || !input.trim()}
                aria-label="ارسال"
                className="shrink-0"
              >
                <Send size={18} />
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
