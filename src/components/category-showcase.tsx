"use client"

import * as React from "react"
import Image from "next/image"
import { motion } from "framer-motion"
import { cn, toPersianDigits } from "@/lib/utils"
import { Icon } from "@/components/icon"
import { categories } from "@/data/site-data"
import { products } from "@/data/products"
// Compute product count per category once
const categoryProductCounts: Record<string, number> = {}
for (const p of products) {
  categoryProductCounts[p.category] = (categoryProductCounts[p.category] || 0) + 1
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.1 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: "easeOut" as const },
  },
}

export function CategoryShowcase() {
  const handleClick = (categoryId: typeof categories[number]["id"]) => {
    window.location.assign(`/category/${categoryId}`)
  }

  return (
    <section className="w-full bg-gradient-to-b from-background to-muted/40 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* heading */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5 }}
          className="mb-10 text-center"
        >
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            دسته‌بندی محصولات
          </h2>
        </motion.div>

        {/* grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-4"
         >
           {categories.map((cat) => {
            const productCount = categoryProductCounts[cat.id] || 0
            return (
              <motion.button
                key={cat.id}
                type="button"
                variants={itemVariants}
                onClick={() => handleClick(cat.id)}
                whileHover={{ y: -6, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={cn(
                  "group relative overflow-hidden rounded-2xl bg-gradient-to-br p-5 text-right shadow-lg ring-1 ring-black/5 transition-shadow hover:shadow-2xl sm:p-6",
                  cat.color,
                )}
              >
                {/* Animated gradient border that pulses on hover */}
                <div className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/30 via-white/10 to-white/30 animate-[gradient-pulse_2s_ease-in-out_infinite]" />
                </div>

                {/* big faint watermark icon — corner (with rotation on hover) */}
                <div className="pointer-events-none absolute -bottom-6 -left-6 opacity-15 transition-all duration-700 group-hover:scale-110 group-hover:rotate-12">
                  <Icon name={cat.icon} size={140} className="text-white" />
                </div>

                {/* glow blob */}
                <div className="pointer-events-none absolute -top-8 -right-8 h-28 w-28 rounded-full bg-white/20 blur-2xl transition-opacity duration-500 group-hover:bg-white/30" />

                {/* category image — local /images/cat asset */}
                <Image
                  src={cat.image ?? ""}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover opacity-20 transition-opacity duration-500 group-hover:opacity-30"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-black/10 to-transparent" />

                {/* icon in translucent rounded square */}
                <div className="relative mb-4 inline-flex h-14 w-14 items-center justify-center rounded-xl bg-white/25 ring-1 ring-white/40 backdrop-blur-sm transition-transform duration-500 group-hover:-translate-y-1 group-hover:rotate-6 sm:h-16 sm:w-16">
                  <Icon name={cat.icon} size={30} className="text-white drop-shadow" />
                </div>

                {/* name + tagline + product count badge */}
                <div className="relative flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-bold text-white drop-shadow-sm sm:text-xl">
                      {cat.name}
                    </h3>
                    <p className="relative mt-1 text-xs text-white/85 sm:text-sm">
                      {cat.tagline}
                    </p>
                  </div>
                  {/* Product count badge */}
                  <span className="shrink-0 rounded-full bg-white/25 px-2.5 py-0.5 text-[11px] font-bold text-white ring-1 ring-white/30 backdrop-blur-sm">
                    {toPersianDigits(productCount)} کالا
                  </span>
                </div>

                {/* link */}
                <div className="relative mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-white">
                  مشاهده محصولات
                  <Icon
                    name="ArrowLeft"
                    size={16}
                    className="transition-transform duration-300 group-hover:-translate-x-1"
                  />
                </div>
              </motion.button>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
