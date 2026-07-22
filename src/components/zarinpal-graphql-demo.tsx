"use client"

import * as React from "react"
import { motion } from "framer-motion"
import {
  CheckCircle,
  XCircle,
  RefreshCw,
  CreditCard,
  TicketCheck,
  ArrowLeftRight,
  Activity,
  Zap,
  ShieldCheck,
} from "lucide-react"

const statusItems = [
  { label: "وضعیت سرویس", value: "فعال", status: "online" as const },
  { label: "تعداد تراکنش‌ها", value: "۲۵۴", status: "neutral" as const },
  { label: "پینگ سرور", value: "۱۲ms", status: "online" as const },
]

const recentTickets = [
  { id: "۱۳۹۸۰۵۲۵۰۳۱۶", status: "بسته شده", type: "success" as const },
  { id: "۱۳۹۸۰۵۲۵۰۳۳۵", status: "پاسخ داده شده", type: "warning" as const },
  { id: "۱۳۹۸۰۵۲۵۰۳۴۲", status: "بسته شده", type: "success" as const },
  { id: "۱۳۹۸۰۵۲۵۰۳۵۷", status: "در انتظار", type: "pending" as const },
]

const statusIcon = (type: "success" | "warning" | "pending") => {
  switch (type) {
    case "success": return <CheckCircle size={12} className="text-violet-400" />
    case "warning": return <RefreshCw size={12} className="text-amber-400" />
    case "pending": return <XCircle size={12} className="text-slate-500" />
  }
}

export function ZarinpalGraphQLDemo() {
  const [refreshing, setRefreshing] = React.useState(false)

  const handleRefresh = () => {
    setRefreshing(true)
    setTimeout(() => setRefreshing(false), 1500)
  }

  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-slate-800 to-slate-900">
      {/* Header */}
      <div className="flex items-center justify-between bg-gradient-to-l from-violet-600/20 via-purple-500/10 to-transparent px-3 py-2.5">
        <div className="flex items-center gap-2">
          <div className="flex size-7 items-center justify-center rounded-lg bg-violet-500/20">
            <Zap size={14} className="text-violet-400" />
          </div>
          <div>
            <span className="text-sm font-bold text-white">زرین‌پال</span>
            <span className="mr-1.5 text-[10px] text-slate-500">GraphQL API</span>
          </div>
        </div>
        <button
          onClick={handleRefresh}
          className="flex size-7 items-center justify-center rounded-lg bg-slate-700/50 text-slate-400 transition-colors hover:bg-slate-600 hover:text-white"
        >
          <RefreshCw size={13} className={refreshing ? "animate-spin" : ""} />
        </button>
      </div>

      {/* Status badges */}
      <div className="grid grid-cols-2 gap-1.5 px-3 pt-2.5 sm:grid-cols-3">
         {statusItems.map((item) => (
          <div
            key={item.label}
            className="flex flex-col items-center gap-0.5 rounded-lg bg-slate-800/80 px-1.5 py-2"
          >
            <div
              className={`size-1.5 rounded-full ${
                item.status === "online" ? "bg-violet-400 shadow-[0_0_6px_rgb(52,211,153)]" : "bg-slate-500"
              }`}
            />
            <span className="text-[10px] font-medium text-white">{item.value}</span>
            <span className="text-[9px] text-slate-500">{item.label}</span>
          </div>
        ))}
      </div>

      {/* Main content - Tickets dashboard */}
      <div className="px-3 pt-2.5 pb-2">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="flex items-center gap-1 text-[10px] font-medium text-slate-400">
            <TicketCheck size={11} className="text-violet-400" />
            آخرین تیکت‌ها
          </span>
          <span className="text-[9px] text-slate-600">query Tickets</span>
        </div>

         <div className="space-y-1">
           {recentTickets.map((ticket, i) => (
            <motion.div
              key={ticket.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
              className="flex items-center justify-between rounded-lg bg-slate-800/50 px-2.5 py-1.5"
            >
              <span className="font-mono text-[10px] text-slate-300 [direction:ltr]">{ticket.id}</span>
              <span className="flex items-center gap-1">
                {statusIcon(ticket.type)}
                <span className="text-[10px] text-slate-400">{ticket.status}</span>
              </span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* API Info Bar */}
      <div className="flex items-center justify-between border-t border-white/5 px-3 py-1.5">
        <div className="flex items-center gap-2 text-[9px] text-slate-600">
          <ShieldCheck size={10} className="text-violet-400/60" />
          <span>status: 200 OK</span>
          <span>|</span>
          <span>content-type: application/json</span>
        </div>
        <div className="flex items-center gap-1 text-[9px] text-slate-600">
          <Activity size={9} />
          <span>latency: ۱۲ms</span>
        </div>
      </div>
    </div>
  )
}
