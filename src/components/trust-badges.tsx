"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { Icon } from "@/components/icon"
import { trustBadges } from "@/data/site-data"

export function TrustBadges() {
  return (
    <section
      aria-label="مزایای خرید از ایران افق | Iran Ofogh"
      className="relative w-full overflow-hidden bg-gradient-to-b from-violet-50/60 via-background to-background py-12 sm:py-14"
    >
      {/* soft decorative blobs */}
      <div className="pointer-events-none absolute -top-16 right-1/4 h-40 w-40 rounded-full bg-violet-200/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-16 left-1/4 h-40 w-40 rounded-full bg-amber-200/30 blur-3xl" />

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5 }}
          className="mb-8 text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
            <Icon name="ShieldCheck" size={16} />
             چرا خرید از ایران افق | Iran Ofogh؟
          </span>
          <h2 className="mt-3 text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
            تجربه‌ای مطمئن و حرفه‌ای از خرید
          </h2>
        </motion.div>

         <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 sm:gap-2.5 lg:grid-cols-6">
           {trustBadges.map((b, i) => (
            <motion.div
              key={b.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45, delay: i * 0.08, ease: "easeOut" }}
              whileHover={{ y: -4 }}
              className="group relative flex flex-col items-center gap-3 rounded-2xl border border-border/80 bg-card p-4 text-center shadow-sm transition-colors hover:border-primary/30 hover:bg-primary/[0.03] sm:p-5"
            >
              {/* Soft glow behind on hover */}
              <div className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-hover:shadow-[0_0_30px_rgba(16,185,129,0.15)]" />

              <div
                className={cn(
                  "relative flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-all duration-300",
                  "group-hover:scale-110 group-hover:bg-primary/15 sm:size-14",
                  "animate-[badge-float_3s_ease-in-out_infinite]",
                )}
                style={{ animationDelay: `${i * 0.3}s` }}
              >
                <Icon name={b.icon} size={26} />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-foreground">{b.title}</h3>
                <p className="text-[11px] leading-snug text-muted-foreground sm:text-xs">
                  {b.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
