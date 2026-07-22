"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { Check, ArrowLeft } from "lucide-react"
import { Icon } from "@/components/icon"
import { ScrollReveal } from "@/components/scroll-reveal"
import { services } from "@/data/blog"
import { useUIStore } from "@/store/ui-store"
import { toast } from "sonner"

export function ServicesSection() {
  const setChatOpen = useUIStore((s) => s.setChatOpen)

  const handleCta = (serviceId: string, title: string) => {
    setChatOpen(true)
  }

  return (
    <section className="relative overflow-hidden bg-card py-16 md:py-24">
      {/* top gradient line */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-primary/40 to-transparent" />

      <div className="container mx-auto px-4">
        <ScrollReveal className="mx-auto mb-12 max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-green-600 px-4 py-1.5 text-sm font-bold text-white shadow-sm">
            <Icon name="Sparkles" size={16} />
             خدمات ایران افق | Iran Ofogh
          </span>
          <h2 className="mt-4 text-3xl font-bold text-balance md:text-4xl">
            تجربه‌ای کامل از خرید تا نصب
          </h2>
          <p className="mt-3 text-muted-foreground text-balance">
            علاوه بر ارائه محصولات اصل، خدمات تخصصی ایران افق | Iran Ofogh همراه شماست
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {services.map((service, idx) => (
            <ScrollReveal key={service.id} delay={idx * 0.12}>
              <div className="fx-hover-stack">
                <div className="fx-hover-stack-layer fx-hover-stack-back" />
                <div className="fx-hover-stack-layer fx-hover-stack-mid" />
                <motion.div
                  whileHover={{ y: -6 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border/60 bg-background p-7 shadow-sm transition-shadow hover:shadow-2xl fx-hover-stack-front"
                >
                {/* gradient glow on hover */}
                <div
                  className={`pointer-events-none absolute -top-20 -left-20 h-40 w-40 rounded-full bg-gradient-to-br ${service.color} opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-20`}
                />

                {/* icon */}
                <div
                  className={`relative mb-5 inline-flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br ${service.color} text-white shadow-lg`}
                >
                  <Icon name={service.icon} size={30} />
                </div>

                <h3 className="mb-2 text-xl font-bold">{service.title}</h3>
                <p className="mb-5 text-sm leading-relaxed text-muted-foreground">
                  {service.description}
                </p>

                {/* features list */}
                <ul className="mb-6 space-y-2.5 flex-1">
                  {service.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2.5 text-sm">
                      <span
                        className={`grid size-5 shrink-0 place-items-center rounded-full bg-gradient-to-br ${service.color} text-white`}
                      >
                        <Check className="size-3" />
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <button
                  onClick={() => handleCta(service.id, service.title)}
                  className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium transition-colors hover:bg-primary hover:text-primary-foreground"
                >
                  {service.id === "consultation" ? "مشاوره رایگان" : "درخواست خدمات"}
                  <ArrowLeft className="size-4" />
                </button>
                </motion.div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  )
}
