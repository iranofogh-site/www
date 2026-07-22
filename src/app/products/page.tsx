import { ScrollProgress } from "@/components/scroll-progress"
import { Suspense } from "react"
import { SearchModal } from "@/components/search-modal"
import { ProductDetailModal } from "@/components/product-detail-modal"
import { OrderTrackingModal } from "@/components/order-tracking-modal"
import { WishlistDrawer } from "@/components/wishlist-drawer"
import { CompareDrawer } from "@/components/compare-drawer"
import { NotificationCenter } from "@/components/notification-center"
import { ProductsContent } from "@/components/products-content"
import { ItemListSchema } from "@/components/seo/structured-data"

export const metadata = {
  title: "لیست محصولات | ایران افق | Iran Ofogh",
  description: "همه محصولات ایران افق | ویدئو پروژکتور استوک و نو با گارانتی معتبر، دوربین مداربسته نظارتی و امنیتی، دوربین نظارتی اماکن ورزشی/آموزشی/اداری/صنعتی، برق خورشیدی و قطعات کامپیوتر | متخصص در دوربین IP و انتقال تصویر آنلاین | فروش، نصب، راه‌اندازی و پشتیبانی حرفه‌ای",
  alternates: {
    canonical: "https://iranofogh.site/products",
  },
}

export default function ProductsPage() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-background" dir="rtl">
      <ScrollProgress />
      <ItemListSchema
        name="لیست محصولات ایران افق"
        items={[
          { name: "ویدئو پروژکتور استوک و نو با گارانتی معتبر", url: "/category/projector" },
          { name: "دوربین مداربسته نظارتی و امنیتی", url: "/category/security" },
          { name: "دوربین نظارتی اماکن ورزشی/آموزشی/اداری/صنعتی", url: "/category/security" },
          { name: "دوربین IP و انتقال تصویر آنلاین", url: "/category/security" },
          { name: "برق خورشیدی", url: "/category/solar" },
          { name: "قطعات کامپیوتر", url: "/category/pc" },
        ]}
      />
      <main className="flex-1">
        <Suspense fallback={<div className="flex items-center justify-center py-20"><div className="size-8 animate-spin rounded-full border-4 border-primary/20 border-t-primary" /></div>}>
          <ProductsContent />
        </Suspense>
      </main>
      <SearchModal />
      <ProductDetailModal />
      <OrderTrackingModal />
      <WishlistDrawer />
      <CompareDrawer />
      <NotificationCenter />
    </div>
  )
}
