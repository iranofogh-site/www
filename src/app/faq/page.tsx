"use client"

import { FaqSection } from "@/components/faq-section"
import { FaqSchema } from "@/components/seo/structured-data"

export default function FaqPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <FaqSchema />
      <FaqSection />
    </div>
  )
}
