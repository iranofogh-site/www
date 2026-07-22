"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion"
import { Icon } from "@/components/icon"
import { Input } from "@/components/ui/input"
import { faqs } from "@/data/site-data"
import { toPersianDigits } from "@/lib/utils"

const categoryIcons: Record<string, string> = {
  عمومی: "Store",
  خدمات: "Headphones",
  ارسال: "Truck",
  پرداخت: "CreditCard",
  محصول: "Package",
  گارانتی: "ShieldCheck",
}

const categoryColors: Record<string, string> = {
  عمومی: "from-sky-500 to-blue-600",
  خدمات: "from-emerald-500 to-teal-600",
  ارسال: "from-orange-500 to-amber-600",
  پرداخت: "from-violet-500 to-purple-600",
  محصول: "from-rose-500 to-pink-600",
  گارانتی: "from-cyan-500 to-sky-600",
}

export function FaqSection() {
  const [search, setSearch] = React.useState("")
  const [activeCategory, setActiveCategory] = React.useState<string | null>(null)

  const categories = React.useMemo(() => {
    const cats = new Set(faqs.map((f) => f.category))
    return Array.from(cats)
  }, [])

  const filtered = React.useMemo(() => {
    return faqs.filter((f) => {
      const matchSearch =
        !search ||
        f.question.includes(search) ||
        f.answer.includes(search)
      const matchCategory = !activeCategory || f.category === activeCategory
      return matchSearch && matchCategory
    })
  }, [search, activeCategory])

  return (
    <section
      id="faq"
      aria-label="سوالات متداول ایران افق | Iran Ofogh"
      className="relative w-full overflow-hidden bg-gradient-to-b from-background via-muted/30 to-background py-16 sm:py-24"
    >
      {/* Decorative background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-40 -top-40 h-80 w-80 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-accent/5 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-10 text-center"
        >
          <span className="fx-loader-hexagon -mt-[72px] mb-3 block text-center" aria-hidden="true">
            <span></span><span></span><span></span>
            <span></span><span></span><span></span>
          </span>
          <h2 className="mb-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            <span className="bg-gradient-to-r from-primary to-violet-600 bg-clip-text text-transparent">
              سوالات متداول
            </span>
          </h2>
          <p className="mx-auto max-w-2xl text-base text-muted-foreground">
            پاسخ پرتکرارترین پرسش‌های مشتریان درباره محصولات، خدمات و فرایند خرید
          </p>
        </motion.div>

        {/* Search */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="relative mx-auto mb-8 max-w-xl"
        >
          <Icon name="Search" size={18} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجوی سوال..."
            className="h-12 rounded-2xl border-border/60 bg-card pr-12 text-sm shadow-sm transition-shadow focus-visible:shadow-md"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
            >
              <Icon name="X" size={16} />
            </button>
          )}
        </motion.div>

        {/* Category tabs */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="mb-8 flex flex-wrap justify-center gap-2"
        >
          <button
            onClick={() => setActiveCategory(null)}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition-all ${
              !activeCategory
                ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                : "bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            همه
          </button>
           {categories.map((cat) => (
             <button
              key={cat}
              onClick={() => setActiveCategory(cat === activeCategory ? null : cat)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium transition-all ${
                activeCategory === cat
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                  : "bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Icon name={categoryIcons[cat] || "HelpCircle"} size={14} />
              {cat}
            </button>
          ))}
        </motion.div>

        {/* Accordion */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 0.3 }}
        >
          {filtered.length > 0 ? (
            <Accordion type="single" collapsible className="w-full space-y-3">
              <AnimatePresence mode="popLayout">
                 {filtered.map((f, i) => (
                  <motion.div
                    key={f.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25, delay: i * 0.03 }}
                  >
                    <AccordionItem
                      value={f.id}
                      className="group rounded-2xl border border-border/50 bg-card shadow-sm transition-all hover:shadow-md data-[state=open]:shadow-md data-[state=open]:border-primary/20"
                    >
                      <AccordionTrigger className="flex w-full items-center justify-between gap-4 px-5 py-4 text-right text-sm font-semibold text-foreground transition-colors hover:text-primary hover:no-underline sm:text-base">
                        <span className="flex items-start gap-3">
                          <span
                            className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm ${
                              categoryColors[f.category] || "from-primary to-violet-600"
                            }`}
                          >
                            <Icon name={categoryIcons[f.category] || "HelpCircle"} size={15} />
                          </span>
                          <span className="pt-0.5">{f.question}</span>
                        </span>
                      </AccordionTrigger>
                      <AccordionContent className="px-5 pb-5 pr-[4.25rem] text-sm leading-7 text-muted-foreground sm:text-[15px]">
                        <div className="border-r-2 border-primary/30 pr-4">
                          {f.answer}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  </motion.div>
                ))}
              </AnimatePresence>
            </Accordion>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center gap-3 rounded-2xl border border-dashed py-16 text-center"
            >
              <Icon name="SearchX" size={48} className="text-muted-foreground/40" />
              <p className="text-base font-medium text-foreground">نتیجه‌ای یافت نشد</p>
              <p className="text-sm text-muted-foreground">
                سوال خود را با کلمات دیگری جستجو کنید
              </p>
            </motion.div>
          )}
        </motion.div>

        {/* Contact CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-12 rounded-2xl bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-6 text-center sm:p-8"
        >
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <Icon name="MessageCircle" size={14} />
            پرسش خود را بپرسید
          </div>
          <p className="mb-2 text-lg font-bold text-foreground">
            پاسخ سوال خود را پیدا نکردید؟
          </p>
          <p className="mb-4 text-sm text-muted-foreground">
            کارشناسان ما آماده پاسخگویی به سوالات شما هستند
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <a
              href="tel:+982691300858"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/25 transition-all hover:bg-primary/90"
            >
              <Icon name="Phone" size={16} />
              {toPersianDigits("۰۲۶-۹۱۳۰۰۸۵۸")}
            </a>
            <button
              onClick={() => {
                const el = document.getElementById("chat-trigger")
                el?.click()
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-2.5 text-sm font-semibold text-foreground transition-all hover:bg-muted"
            >
              <Icon name="MessageCircle" size={16} />
              چت آنلاین
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
