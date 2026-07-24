import { Metadata } from "next"
import { FaqSection } from "@/components/faq-section"
import { FaqSchema } from "@/components/seo/structured-data"

export const metadata: Metadata = {
  title: "سوالات متداول | ایران افق",
  description:
    "پاسخ پرتکرارترین پرسش‌های مشتریان درباره گارانتی، نصب، ارسال، پرداخت و محصولات ایران افق.",
  alternates: {
    canonical: "https://iranofogh.site/faq",
  },
}

export default function FaqPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <FaqSchema />
      <FaqSection />
    </div>
  )
}
