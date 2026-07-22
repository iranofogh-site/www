"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import type { Product } from "@/lib/types"

import { ScrollProgress } from "@/components/scroll-progress"
import { HeroSlider } from "@/components/hero-slider"
import { ProductCarousel } from "@/components/product-carousel"
import { ProductSection } from "@/components/product-section"
import { AboutSection } from "@/components/about-section"
import { ServicesSection } from "@/components/services-section"

const SearchModal = dynamic(() => import("@/components/search-modal").then((m) => ({ default: m.SearchModal })), { ssr: false })
const ProductDetailModal = dynamic(() => import("@/components/product-detail-modal").then((m) => ({ default: m.ProductDetailModal })), { ssr: false })
const OrderTrackingModal = dynamic(() => import("@/components/order-tracking-modal").then((m) => ({ default: m.OrderTrackingModal })), { ssr: false })
const WishlistDrawer = dynamic(() => import("@/components/wishlist-drawer").then((m) => ({ default: m.WishlistDrawer })), { ssr: false })
const CompareDrawer = dynamic(() => import("@/components/compare-drawer").then((m) => ({ default: m.CompareDrawer })), { ssr: false })
const NotificationCenter = dynamic(() => import("@/components/notification-center").then((m) => ({ default: m.NotificationCenter })), { ssr: false })

import { FaqSection } from "@/components/faq-section"

import { FlashSaleSection } from "@/components/flash-sale-section"
import { CategoryImageStrip } from "@/components/category-image-strip"
import { BrandCarousel } from "@/components/brand-carousel"

export default function Home() {
  const [discounted, setDiscounted] = React.useState<Product[]>([])
  const [newProducts, setNewProducts] = React.useState<Product[]>([])
  const [featured, setFeatured] = React.useState<Product[]>([])

  const refreshHomeProducts = React.useCallback(() => {
    fetch("/api/products?flashSale=true")
      .then((r) => r.json())
      .then((data) => {
        const flashSaleProducts = (data.products ?? []).filter(
          (p: Product) => p.flashSale || (p.oldPrice != null && p.oldPrice > p.price),
        )
        if (flashSaleProducts.length === 0) {
          return fetch("/api/admin/seed", { method: "POST" }).then((res) => res.json()).then(() =>
            fetch("/api/products?flashSale=true").then((r) => r.json())
          )
        }
        return Promise.resolve({ products: flashSaleProducts })
      })
      .then((data) => {
        const items = (data?.products ?? []).filter(
          (p: Product) => p.flashSale || (p.oldPrice != null && p.oldPrice > p.price),
        )
        setDiscounted(items.slice(0, 12))
      })
      .catch((err) => console.error("[homepage] flash sale fetch failed:", err))

    fetch("/api/products")
      .then((r) => r.json())
      .then((data) => {
        const items = data.products ?? []
        setNewProducts(items.filter((p: Product) => p.isNew).slice(0, 8))
        setFeatured(items.filter((p: Product) => p.featured).slice(0, 8))
      })
      .catch((err) => console.error("[homepage] products fetch failed:", err))
  }, [])

  React.useEffect(() => {
    refreshHomeProducts()
    const handler = () => refreshHomeProducts()
    if (typeof window !== "undefined") {
      window.addEventListener("products-changed", handler as EventListener)
    }
    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("products-changed", handler as EventListener)
      }
    }
  }, [refreshHomeProducts])

  return (
    <div className="flex min-h-screen flex-col bg-background" dir="rtl">
      <ScrollProgress />
      <main className="flex-1">
        {/* Hero */}
        <section id="home" className="mt-3 sm:mt-5 md:mt-6">
          <HeroSlider />
        </section>

        {/* Category strip */}
        <CategoryImageStrip />

        {/* Spacer */}
        <div className="h-3 sm:h-4 md:h-5" />

        {/* Amazing discount section with timer */}
        {discounted.length > 0 && <FlashSaleSection products={discounted} />}

        {/* Main products section with filters (id="products") */}
        <ProductSection />

        {/* Promo divider */}
        <div className="mb-8 mt-4 flex w-full justify-center">
          <div className="fx-misc-divider">
            <span>ایران افق</span>
          </div>
        </div>
        <BrandCarousel />

        {/* Extra spacing after brand carousel */}
        <div className="h-16 w-full" />

        {/* New arrivals carousel */}
        {newProducts.length > 0 && (
          <ProductCarousel
            title="جدیدترین محصولات"
            subtitle="تازه‌های فروشگاه"
            products={newProducts}
            icon="Bot"
          />
        )}

        {/* Services */}
        <ServicesSection />

        {/* Featured carousel */}
        {featured.length > 0 && (
          <ProductCarousel
            title="انتخاب ایران افق | Iran Ofogh"
            subtitle="محصولات منتخب و حرفه‌ای"
            products={featured}
            icon="Crown"
          />
        )}

        <AboutSection />

        {/* SEO-rich introduction content — improves text-to-code ratio */}
        <section className="w-full bg-muted/20 py-12" dir="rtl">
         <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
           <h2 className="mb-6 text-center text-2xl font-bold text-foreground sm:text-3xl">
             فروشگاه اینترنتی ایران افق | Iran Ofogh
           </h2>
           <div className="prose prose-lg prose-right mx-auto max-w-4xl text-justify text-sm leading-7 text-muted-foreground sm:text-base sm:leading-8" dir="rtl">
             <p className="mb-4">
               ایران افق مرجع تخصصی ویدئو پروژکتور در استان البرز است و در زمینه فروش ویدئو پروژکتور، دوربین مداربسته، دوربین نظارتی اماکن ورزشی، برق خورشیدی و قطعات کامپیوتر فعالیت می‌کند. ما با بیش از ۱۵ سال تجربه درخشان در بازار ایران، به عنوان یک مرجع تخصصی ویدئو پروژکتور در استان البرز شناخته می‌شویم و هدف ما ارائه محصولات اصل و باکیفیت از برندهای مطرح جهانی مانند اپسون، اپتوما، داهوا، هایک ویژن، اینتل و گیگابایت به همراه گارانتی معتبر و خدمات پس از فروش حرفه‌ای است.
             </p>
             <p className="mb-4">
               در ایران افق می‌توانید ویدئو پروژکتور استوک و نو با گارانتی معتبر، ویدئو پروژکتورهای سینمای خانگی 4K و اداری، پرده نمایش، دوربین مداربسته نظارتی و امنیتی (دام، بولت، PTZ)، دوربین‌های نظارتی اماکن ورزشی، آموزشی، اداری و صنعتی، دوربین‌های IP با انتقال تصویر آنلاین، سیستم‌های ذخیره‌ساز NVR، پنل‌های خورشیدی مونوکریستال و پلی‌کریستال، اینورترهای خورشیدی، باتری‌های سولار، کیت‌های کامل برق خورشیدی برای منازل و ویلاها، قطعات کامپیوتر از جمله مانیتور، پردازنده، مادربرد، رم، کارت گرافیک، کیس و تجهیزات گیمینگ را با بهترین قیمت و بالاترین کیفیت خریداری کنید. همچنین فروش، نصب، راه‌اندازی و پشتیبانی حرفه‌ای تجهیزات امنیتی و ویدئو پروژکتور ارائه می‌شود.
             </p>
             <p className="mb-4">
               تمامی محصولات ایران افق دارای ضمانت اصالت و سلامت کالا هستند. ویدئو پروژکتورها با ۲۴ ماه گارانتی، دوربین‌های مداربسته با ۱۸ ماه گارانتی، پنل‌های خورشیدی با ۲۵ سال گارانتی و قطعات کامپیوتر با گارانتی برند مربوطه ارائه می‌شوند. همچنین تیم فنی مجرب ما خدمات نصب و راه‌اندازی حرفه‌ای را برای انواع تجهیزات در سراسر کشور ارائه می‌دهد. برای کیت‌های برق خورشیدی، نصب به صورت رایگان انجام می‌شود.
             </p>
             <p className="mb-4">
               ارسال سفارش‌ها در تهران به صورت همان روز و برای شهرستان‌ها بین ۲ تا ۵ روز کاری انجام می‌شود. برای سفارش‌های بالای ۵ میلیون تومان، ارسال در سراسر کشور رایگان است. مشاوران متخصص ایران افق از طریق چت آنلاین، تلفن و حضوری به‌صورت کاملاً رایگان شما را در انتخاب بهترین محصول متناسب با نیاز و بودجه‌تان راهنمایی می‌کنند. برای مشاوره تخصصی خرید ویدئو پروژکتور استوک و نو، انتخاب دوربین مداربسته نظارتی و امنیتی/اماکن ورزشی، طراحی کیت برق خورشیدی یا راه‌اندازی تجهیزات امنیتی، با کارشناسان ما تماس بگیرید.
             </p>
             <p>
               ایران افق با پشتیبانی ۲۴ ساعته، ۷ روز ضمانت بازگشت کالا، پرداخت امن از طریق درگاه زرین‌پال و ارائه فاکتور رسمی، تجربه خریدی مطمئن و لذت‌بخش را برای شما فراهم می‌کند. ما متخصص در دوربین IP و انتقال تصاویر به صورت آنلاین هستیم و در کنار فروش، نصب، راه‌اندازی و پشتیبانی حرفه‌ای ویدئو پروژکتور، تجهیزات امنیتی، برق خورشیدی و قطعات کامپیوتر قرار داریم. برای اطلاع از جدیدترین محصولات، تخفیف‌های ویژه و مقالات آموزشی، ما را در شبکه‌های اجتماعی دنبال کنید و از وبلاگ ایران افق دیدن نمایید.
             </p>
           </div>
         </div>
        </section>

        <FaqSection />

      </main>

      {/* Overlays & interactive layers */}
      <SearchModal />
      <ProductDetailModal />
      <OrderTrackingModal />
      <WishlistDrawer />
      <CompareDrawer />
      <NotificationCenter />
    </div>
  )
}
