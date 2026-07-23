"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { products } from "@/data/products"
import { categories, companyInfo } from "@/data/site-data"
import { ProductCarousel } from "@/components/product-carousel"
import { CategoryShowcase } from "@/components/category-showcase"
import { cn, toPersianDigits } from "@/lib/utils"
import { Icon } from "@/components/icon"
import { ProductCountdown } from "@/components/product-countdown"
import { HeroGrid } from "@/components/heros/hero-grid"

function SuruchiHeader() {
  return (
    <header className="w-full bg-white shadow-sm" dir="rtl">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 py-3">
          {/* Logo */}
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <div className="relative size-10">
              <Image
                src="/images/logo/logo_transparent_circle.png"
                alt="ایران افق"
                fill
                className="object-contain"
                priority
              />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-extrabold text-slate-900 sm:text-base">ایران افق</span>
              <span className="hidden text-[11px] text-muted-foreground sm:block">تخصصی‌ترین مرجع تجهیزات حرفه‌ای</span>
            </div>
          </Link>

          {/* Search — desktop */}
          <div className="hidden md:flex flex-1 max-w-xl mx-4">
            <div className="flex w-full items-center rounded-full border border-border bg-background px-3 py-2 shadow-sm">
              <select
                aria-label="دسته‌بندی جستجو"
                className="h-9 rounded-l-full border-0 bg-muted/60 px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
              >
                <option>All Tags</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <input
                type="search"
                placeholder="جستجو در فروشگاه..."
                className="h-9 flex-1 rounded-r-full border-0 bg-transparent px-3 text-sm focus:outline-none"
              />
              <button
                type="button"
                aria-label="جستجو"
                className="inline-flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground"
              >
                <Icon name="Search" size={16} />
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            <Link
              href="/account/login"
              className="inline-flex size-10 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100"
              title="حساب کاربری"
            >
              <Icon name="User" size={20} />
            </Link>
            <Link
              href="/pages/wishlist"
              className="relative inline-flex size-10 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100"
              title="علاقه‌مندی‌ها"
            >
              <Icon name="Heart" size={20} />
              <span className="absolute -right-1 -top-1 flex min-w-[18px] items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white">
                0
              </span>
            </Link>
            <Link
              href="/cart"
              className="relative inline-flex size-10 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100"
              title="سبد خرید"
            >
              <Icon name="ShoppingCart" size={20} />
              <span className="absolute -right-1 -top-1 flex min-w-[18px] items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white">
                0
              </span>
            </Link>
          </div>
        </div>

        {/* Mobile search */}
        <div className="md:hidden pb-3">
          <div className="flex w-full items-center rounded-full border border-border bg-background px-3 py-2 shadow-sm">
            <select
              aria-label="دسته‌بندی جستجو"
              className="h-9 rounded-l-full border-0 bg-muted/60 px-3 text-xs font-medium text-foreground focus:outline-none"
            >
              <option>All Tags</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            <input
              type="search"
              placeholder="جستجو..."
              className="h-9 flex-1 rounded-r-full border-0 bg-transparent px-3 text-sm focus:outline-none"
            />
            <button
              type="button"
              aria-label="جستجو"
              className="inline-flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground"
            >
              <Icon name="Search" size={16} />
            </button>
          </div>
        </div>

        {/* Nav */}
        <nav className="hidden md:flex items-center gap-6 border-t border-border/60 py-2 text-sm font-medium text-slate-600">
          <Link href="/" className="hover:text-primary">Home</Link>
          <Link href="/products" className="hover:text-primary">Products</Link>
          <Link href="/category" className="hover:text-primary">Categories</Link>
          <Link href="/blog" className="hover:text-primary">Blog</Link>
          <Link href="/pages/wishlist" className="hover:text-primary">Wishlist</Link>
        </nav>
      </div>
    </header>
  )
}

function CategoryTabs({ active, onChange }: { active: string; onChange: (v: string) => void }) {
  const tabs = [
    "Accessories",
    "Electronics",
    "Mobile Phone",
    "Audio Devices",
    "Electronics Hardware",
  ]

  return (
    <div className="w-full">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2 border-b border-border">
          {tabs.map((tab) => {
            const isActive = active === tab
            return (
              <button
                key={tab}
                type="button"
                onClick={() => onChange(tab)}
                className={cn(
                  "relative px-4 py-2 text-sm font-medium transition-colors",
                  isActive ? "text-primary" : "text-muted-foreground hover:text-primary",
                )}
              >
                {tab}
                {isActive && (
                  <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-primary" />
                )}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function BlogSection() {
  const posts = [
    {
      id: 1,
      title: "نکات مهم در خرید ویدئو پروژکتور",
      date: "۱۴۰۴/۰۵/۱۰",
      image: "/images/hero-projector.png",
    },
    {
      id: 2,
      title: "مقایسه دوربین‌های مداربسته داهوا و هایک ویژن",
      date: "۱۴۰۴/۰۵/۰۸",
      image: "/images/hero-camera.png",
    },
    {
      id: 3,
      title: "چگونه کیت برق خورشیدی انتخاب کنیم؟",
      date: "۱۴۰۴/۰۵/۰۵",
      image: "/images/hero-solar.png",
    },
  ]

  return (
    <section className="w-full py-10 sm:py-12">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-foreground sm:text-2xl">Latest Blog</h2>
            <p className="text-sm text-muted-foreground">آخرین مقالات و معرفی‌ها</p>
          </div>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1 text-sm font-medium text-primary"
          >
            مشاهده همه
            <Icon name="ChevronLeft" size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <article
              key={post.id}
              className="group overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden">
                <Image
                  src={post.image}
                  alt={post.title}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-col gap-2 p-4">
                <span className="text-xs text-muted-foreground">{post.date}</span>
                <h3 className="line-clamp-2 text-base font-bold text-foreground">
                  {post.title}
                </h3>
                <Link
                  href={`/blog/${post.id}`}
                  className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-primary"
                >
                  ادامه مطلب
                  <Icon name="ArrowLeft" size={16} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function SuruchiFooter() {
  const aboutLinks = ["تماس با ما", "درباره ما", "حریم خصوصی", "قوانین"].map((label, idx) => ({
    label,
    href: idx === 0 ? "/contact" : idx === 1 ? "/about" : idx === 2 ? "/privacy" : "/terms",
  }))

  const quickLinks = categories.map((cat) => ({
    label: cat.name,
    href: `/category/${cat.slug}`,
  }))

  const companyLinks = [
    { label: "وبلاگ", href: "/blog" },
    { label: "نمونه کارها", href: "/portfolio" },
    { label: "خدمات", href: "/services" },
    { label: "سوالات متداول", href: "/faq" },
  ]

  return (
    <footer className="w-full bg-slate-900 text-slate-300">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* About us */}
          <div className="flex flex-col gap-3">
            <h3 className="text-base font-bold text-white">درباره ما</h3>
            <p className="text-sm leading-7 text-slate-400">
              فروشگاه اینترنتی ایران افق | Iran Ofogh مرجع تخصصی ویدئو پروژکتور، دوربین مداربسته، برق خورشیدی و قطعات کامپیوتر در استان البرز.
            </p>
            <div className="flex items-center gap-3">
              <Link href="/" className="text-sm text-slate-300 hover:text-white">خانه</Link>
              <Link href="/products" className="text-sm text-slate-300 hover:text-white">محصولات</Link>
              <Link href="/blog" className="text-sm text-slate-300 hover:text-white">وبلاگ</Link>
            </div>
          </div>

          {/* Quick Links */}
          <div className="flex flex-col gap-3">
            <h3 className="text-base font-bold text-white">Quick Links</h3>
            <ul className="flex flex-col gap-2">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-slate-400 hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div className="flex flex-col gap-3">
            <h3 className="text-base font-bold text-white">Company</h3>
            <ul className="flex flex-col gap-2">
              {companyLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-slate-400 hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div className="flex flex-col gap-3">
            <h3 className="text-base font-bold text-white">Newsletter</h3>
            <p className="text-sm leading-7 text-slate-400">
              برای اطلاع از جدیدترین محصولات و تخفیف‌های ویژه، ایمیل خود را وارد کنید.
            </p>
            <form
              onSubmit={(e) => e.preventDefault()}
              className="flex w-full flex-col gap-2"
            >
              <input
                type="email"
                placeholder="ایمیل شما"
                className="h-10 rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary/60"
              />
              <button
                type="submit"
                className="h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
              >
                عضویت
              </button>
            </form>
          </div>
        </div>

        <div className="mt-8 border-t border-white/10 pt-4 text-center text-xs text-slate-500">
          © {toPersianDigits(String(new Date().getFullYear()))} {companyInfo.name}. تمامی حقوق محفوظ است.
        </div>
      </div>
    </footer>
  )
}

export default function ShopifySuruchiPage() {
  const [discounted, setDiscounted] = React.useState<typeof products>([])
  const [newProducts, setNewProducts] = React.useState<typeof products>([])
  const [featured, setFeatured] = React.useState<typeof products>([])
  const [activeTab, setActiveTab] = React.useState("Accessories")

  React.useEffect(() => {
    setDiscounted(products.filter((p) => p.oldPrice && p.oldPrice > p.price).slice(0, 8))
    setNewProducts(products.filter((p) => p.isNew).slice(0, 8))
    setFeatured(products.filter((p) => p.featured).slice(0, 8))
  }, [])

  const bestDealsEnd = React.useMemo(() => new Date(Date.now() + 1000 * 60 * 60 * 24 * 2).toISOString(), [])

  return (
    <div className="flex min-h-screen flex-col bg-background" dir="rtl">
      <SuruchiHeader />

      <main className="flex-1">
      {/* Hero grid */}
      <HeroGrid />

        {/* Category strip */}
        <section className="py-6">
          <CategoryShowcase />
        </section>

        <div className="h-4 w-full" />

        {/* Best Selling */}
        {newProducts.length > 0 && (
          <section className="py-6">
            <ProductCarousel
              title="Best Selling Products"
              subtitle="پرفروش‌ترین محصولات"
              products={newProducts}
              icon="TrendingUp"
            />
          </section>
        )}

        {/* Trending */}
        {featured.length > 0 && (
          <section className="py-6">
            <ProductCarousel
              title="Trending This Week"
              subtitle="محبوب‌ترین محصولات این هفته"
              products={featured}
              icon="Flame"
            />
          </section>
        )}

        {/* Best Deals */}
        {discounted.length > 0 && (
          <section className="py-6">
            <ProductCarousel
              title="Best Deals Product"
              subtitle="به صرفه‌ترین خریدهای امروز"
              products={discounted}
              icon="Percent"
              timer={
                <div className="shrink-0">
                  <ProductCountdown />
                </div>
              }
            />
          </section>
        )}

        {/* Category tabs */}
        <section className="py-4">
          <CategoryTabs active={activeTab} onChange={setActiveTab} />
          <div className="py-6">
            <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
              <p className="text-sm text-muted-foreground">
                شما در حال مشاهده محصولات دسته <span className="font-semibold text-foreground">{activeTab}</span> هستید.
              </p>
            </div>
          </div>
        </section>

        {/* Blog */}
        <BlogSection />

        {/* Extra SEO content block */}
        <section className="w-full bg-muted/20 py-12" dir="rtl">
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="mb-6 text-center text-2xl font-bold text-foreground sm:text-3xl">
              فروشگاه اینترنتی ایران افق | Iran Ofogh
            </h2>
            <div className="prose prose-lg prose-right mx-auto max-w-4xl text-justify text-sm leading-7 text-muted-foreground sm:text-base sm:leading-8" dir="rtl">
              <p className="mb-4">
                ایران افق مرجع تخصصی ویدئو پروژکتور در استان البرز است و در زمینه فروش ویدئو پروژکتور، دوربین مداربسته، دوربین نظارتی اماکن ورزشی، برق خورشیدی و قطعات کامپیوتر فعالیت می‌کند. ما با بیش از ۱۵ سال تجربه درخشان در بازار ایران، به عنوان یک مرجع تخصصی ویدئو پروژکتور در استان البرز شناخته می‌شویم و هدف ما ارائه محصولات اصل و باکیفیت از برندهای مطرح جهانی به همراه گارانتی معتبر و خدمات پس از فروش حرفه‌ای است.
              </p>
            </div>
          </div>
        </section>
      </main>

      <SuruchiFooter />
    </div>
  )
}
