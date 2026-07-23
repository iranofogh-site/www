import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "قالب سوروچی | Shopify Demo | ایران افق",
  description: "نسخه نمایشی قالب Shopify سوروچی (Suruchi) برای فروشگاه ایران افق.",
}

export default function ShopifySuruchiLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background" dir="rtl">
      {children}
    </div>
  )
}
