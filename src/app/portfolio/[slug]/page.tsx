import { notFound } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { Metadata } from "next"
import { portfolioItems } from "@/data/portfolio"
import { Icon } from "@/components/icon"
import { Check, ArrowLeft, MapPin, Calendar, User, UserRound } from "lucide-react"

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const item = portfolioItems.find((p) => p.slug === slug)
  if (!item) return { title: "پروژه یافت نشد | ایران افق" }
  return {
    title: `${item.title} | ایران افق`,
    description: item.description,
  }
}

export default async function PortfolioDetailPage({ params }: Props) {
  const { slug } = await params
  const item = portfolioItems.find((p) => p.slug === slug)
  if (!item) notFound()

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-background to-muted/30 py-6 sm:py-10" dir="rtl">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Back link */}
        <Link
          href="/portfolio"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary mb-6 transition-colors"
        >
          <ArrowLeft className="size-4" />
          بازگشت به نمونه کارها
        </Link>

        {/* Hero */}
        <div className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-primary/10 to-violet-600/10 border p-8 md:p-12">
          {item.images[0] ? (
            <Image
              src={item.images[0]}
              alt={item.title}
              fill
              className="object-cover opacity-20"
              sizes="(max-width: 1024px) 100vw, 1024px"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center opacity-5">
              <Icon name="Image" size={120} />
            </div>
          )}
          <div className="relative">
            <span className="inline-flex items-center rounded-full bg-primary/20 px-3 py-1 text-xs font-semibold text-primary mb-3">
              {item.category}
            </span>
            <h1 className="text-2xl md:text-3xl font-bold mb-3">{item.title}</h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <MapPin className="size-4" />
                {item.location}
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="size-4" />
                {item.date}
              </span>
              <span className="flex items-center gap-1.5">
                <User className="size-4" />
                {item.client}
              </span>
              <span className="flex items-center gap-1.5 font-medium text-primary">
                <UserRound className="size-4" />
                تکنسین: {item.technician}
              </span>
            </div>
          </div>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {/* Gallery */}
          {item.images.length > 0 && (
            <div className="md:col-span-3">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {item.images.map((src, i) => (
                  <div
                    key={src}
                    className="relative aspect-[4/3] overflow-hidden rounded-2xl border bg-muted"
                  >
                    <Image
                      src={src}
                      alt={`${item.title} - تصویر ${i + 1}`}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Main Content */}
          <div className="md:col-span-2 space-y-6">
            {/* Description */}
            <div className="rounded-2xl border bg-card p-6">
              <h2 className="text-lg font-bold mb-4">توضیحات پروژه</h2>
              <div className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {item.fullDescription}
              </div>
            </div>

            {/* Results */}
            <div className="rounded-2xl border bg-card p-6">
              <h2 className="text-lg font-bold mb-4">نتایج پروژه</h2>
              <ul className="space-y-3">
                {item.results.map((result) => (
                  <li key={result} className="flex items-center gap-3 text-sm">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-600">
                      <Check className="size-3.5" />
                    </span>
                    {result}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Tags */}
            <div className="rounded-2xl border bg-card p-5">
              <h3 className="font-bold text-sm mb-3">برچسب‌ها</h3>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Client Info */}
            <div className="rounded-2xl border bg-card p-5">
              <h3 className="font-bold text-sm mb-3">اطلاعات کارفرما</h3>
              <p className="text-sm font-medium">{item.client}</p>
              <p className="text-xs text-muted-foreground mt-1">{item.location}</p>
            </div>

            {/* Testimonial */}
            {item.testimonial && (
              <div className="rounded-2xl border bg-card p-5">
                <h3 className="font-bold text-sm mb-3">نظر کارفرما</h3>
                <div className="relative rounded-xl bg-muted/50 p-4">
                  <p className="text-sm italic text-muted-foreground">&ldquo;{item.testimonial.text}&rdquo;</p>
                  <div className="mt-3 border-t pt-3">
                    <p className="text-sm font-medium">{item.testimonial.author}</p>
                    <p className="text-xs text-muted-foreground">{item.testimonial.role}</p>
                  </div>
                </div>
              </div>
            )}

            {/* CTA */}
            <Link
              href="/contact"
              className="flex items-center justify-center gap-2 rounded-xl bg-primary p-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              <Icon name="Phone" size={16} />
              درخواست پروژه مشابه
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
