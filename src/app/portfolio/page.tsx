import { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { portfolioItems } from "@/data/portfolio"
import { Icon } from "@/components/icon"
import { MapPin, Calendar, ArrowLeft } from "lucide-react"

export const metadata: Metadata = {
  title: "نمونه کارها | ایران افق",
  description: "مشاهده نمونه پروژه‌های نصب، راه‌اندازی و پشتیبانی دوربین مداربسته آی‌پی و انتقال تصویر ایران افق در سراسر کشور.",
}

export default function PortfolioPage() {
  const categories = ["همه", "دوربین آی‌پی"]
  return (
    <div className="relative min-h-screen bg-gradient-to-b from-background to-muted/30 py-6 sm:py-10" dir="rtl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-10 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-600 px-4 py-1.5 text-sm font-bold text-white shadow-sm">
            <Icon name="Briefcase" size={16} />
            نمونه کارهای ایران افق
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
            <span className="bg-gradient-to-r from-primary to-violet-600 bg-clip-text text-transparent">
              نمونه کارهای فروش نصب و راه اندازی و پشتیبانی دوربین آی پی و انتقال تصویر
            </span>
          </h1>
          <p className="mt-2 max-w-2xl mx-auto text-muted-foreground">
            افتخار ما اجرای پروژه‌های موفق دوربین مداربسته آی‌پی و انتقال تصویر در سراسر کشور است
          </p>
        </div>

        {/* Filters */}
        <div className="mb-8 flex flex-wrap items-center justify-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-primary/40 hover:text-primary"
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Portfolio Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-14">
          {portfolioItems.map((item) => (
            <Link
              key={item.id}
              href={`/portfolio/${item.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-all hover:shadow-lg hover:-translate-y-1"
            >
              {/* Image */}
              <div className="relative h-48 overflow-hidden bg-gradient-to-br from-primary/10 to-violet-600/10">
                {item.images[0] ? (
                  <Image
                    src={item.images[0]}
                    alt={item.title}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="rounded-full bg-primary/20 p-5">
                      <Icon name="Image" size={32} className="text-primary/60" />
                    </div>
                  </div>
                )}
                <div className="absolute bottom-3 right-3">
                  <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-slate-700 shadow-sm backdrop-blur">
                    {item.category}
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                  <MapPin className="size-3.5" />
                  <span>{item.location}</span>
                  <Calendar className="size-3.5 mr-2" />
                  <span>{item.date}</span>
                </div>
                <h3 className="mb-2 font-bold group-hover:text-primary transition-colors">{item.title}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2 flex-1">{item.description}</p>
                <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-primary">
                  <Icon name="UserRound" size={14} />
                  <span>تکنسین فنی: {item.technician}</span>
                </div>
                {/* Tags */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {item.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="mt-4 flex items-center gap-1 text-sm font-medium text-primary">
                  مشاهده جزئیات
                  <ArrowLeft className="size-4" />
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* CTA */}
        <div className="rounded-3xl bg-gradient-to-br from-violet-600/10 to-primary/10 border p-8 md:p-12 text-center">
          <h2 className="text-2xl font-bold mb-3">پروژه خود را به ما بسپارید</h2>
          <p className="text-muted-foreground max-w-lg mx-auto mb-6">
            برای مشاوره رایگان و دریافت پیشنهاد فنی پروژه خود، با کارشناسان ما تماس بگیرید
          </p>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            شروع پروژه جدید
          </Link>
        </div>
      </div>
    </div>
  )
}
