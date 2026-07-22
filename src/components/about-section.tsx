"use client"

import * as React from "react"
import Image from "next/image"
import { motion } from "framer-motion"
import { Icon } from "@/components/icon"
import { Button } from "@/components/ui/button"
import { companyInfo, testimonials } from "@/data/site-data"

const differentiators = [
  { icon: "ShieldCheck", title: "گارانتی اصالت کالا", desc: "تمامی محصولات اصل و معتبر با گارانتی رسمی برند" },
  { icon: "Wrench", title: "نصب حرفه‌ای", desc: "تیم فنی مجرب در سراسر کشور با بیش از ۱۵ سال تجربه" },
  { icon: "Headphones", title: "مشاوره رایگان", desc: "قبل و بعد از خرید، هر سوالی که دارید پاسخ داده می‌شود" },
  { icon: "Truck", title: "ارسال سراسری", desc: "ارسال سریع به تمامی نقاط ایران با بسته‌بندی استاندارد" },
  { icon: "CreditCard", title: "پرداخت امن", desc: "درگاه پرداخت زرینپال با امنیت بالا" },
  { icon: "RefreshCw", title: "پشتیبانی ۲۴ ساعته", desc: "همیشه در کنار شما، حتی بعد از تحویل" },
]

export function AboutSection() {
  const [imgOk, setImgOk] = React.useState(true)

  function scrollToProducts() {
    document.getElementById("products")?.scrollIntoView({ behavior: "smooth", block: "start" })
  }
  function scrollToFooter() {
    document.getElementById("footer")?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  return (
    <section
      id="about"
      aria-label="درباره ایران افق | Iran Ofogh"
      className="relative w-full overflow-hidden bg-gradient-to-b from-muted/30 to-background py-14 sm:py-16"
    >
      <div className="pointer-events-none absolute -top-16 -left-20 h-56 w-56 rounded-full bg-violet-200/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-16 -right-20 h-56 w-56 rounded-full bg-amber-200/25 blur-3xl" />

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-11">
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="relative"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl shadow-xl ring-1 ring-black/5">
              <div className="absolute inset-0 bg-gradient-to-br from-violet-600 via-purple-600 to-violet-800" />
              {imgOk && (
                <Image
                  src="/images/about-store.png"
                  alt="نمای فروشگاه ایران افق | Iran Ofogh"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  onError={() => setImgOk(false)}
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
              {!imgOk && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <Icon name="Store" size={200} className="text-white/20" />
                </div>
              )}
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.08]"
                style={{
                  backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
                  backgroundSize: "26px 26px",
                }}
              />
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.25, type: "spring" }}
              className="absolute -bottom-5 right-4 flex items-center gap-3 rounded-2xl border border-border/80 bg-card/95 p-3 shadow-xl backdrop-blur-sm sm:right-6 sm:p-4"
            >
              <div className="flex size-11 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600">
                <Icon name="Award" size={22} />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-extrabold leading-none text-foreground">۱۵+</span>
                <span className="text-[11px] text-muted-foreground sm:text-xs">سال تجربه تخصصی</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="absolute -top-4 left-4 flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-bold text-white shadow-lg sm:left-6"
            >
              <Icon name="Bot" size={14} />
              پشتیبانی هوشمند
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
              <Icon name="Store" size={16} />
              چرا ایران افق | Iran Ofogh؟
            </span>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
              درباره {companyInfo.name}
            </h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">{companyInfo.description}</p>

            <div className="mt-7 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {differentiators.map((d, i) => (
                <motion.div
                  key={d.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.06 }}
                  className="group flex items-start gap-3 rounded-xl border border-border/60 bg-card p-3 transition-colors hover:border-primary/30 hover:bg-primary/[0.03]"
                >
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-transform group-hover:scale-110">
                    <Icon name={d.icon} size={18} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-foreground">{d.title}</span>
                    <span className="text-[11px] text-muted-foreground sm:text-xs">{d.desc}</span>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" onClick={scrollToProducts} className="gap-2 rounded-xl">
                <Icon name="ShoppingCart" size={18} />
                مشاهده محصولات
              </Button>
              <Button size="lg" variant="outline" onClick={scrollToFooter} className="gap-2 rounded-xl">
                <Icon name="Phone" size={18} />
                تماس با ما
              </Button>
            </div>
          </motion.div>
        </div>

        <div className="mt-10">
          <h3 className="mb-4 text-center text-lg font-bold text-foreground">مشتریان ما چه می‌گویند</h3>
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
            {testimonials.slice(0, 3).map((t) => (
              <div key={t.id} className="rounded-2xl border border-border/70 bg-card/90 p-4 shadow-sm">
                <div className="flex items-center gap-2">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">{t.initial}</div>
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-foreground">{t.name}</span>
                    <span className="text-[11px] text-muted-foreground">{t.role} — {t.city}</span>
                  </div>
                </div>
                <p className="mt-2.5 text-xs leading-6 text-slate-600">{t.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
