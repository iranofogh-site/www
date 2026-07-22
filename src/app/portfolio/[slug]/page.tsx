import { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { portfolioItems } from "@/data/portfolio"
import { Icon } from "@/components/icon"
import { MapPin, Calendar, ArrowLeft, Star, MessageSquare } from "lucide-react"

type PageProps = {
  params: { slug: string }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const item = portfolioItems.find((p) => p.slug === params.slug)
  if (!item) return { title: "نمونه کار | 404" }
  return {
    title: `${item.title} | ایران افق`,
    description: item.description,
    alternates: { canonical: `/portfolio/${item.slug}` },
  }
}

export default function PortfolioDetailPage({ params }: PageProps) {
  const item = portfolioItems.find((p) => p.slug === params.slug)
  if (!item) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-20 text-center" dir="rtl">
        <h1 className="text-2xl font-bold">نمونه کار پیدا نشد</h1>
        <Link href="/portfolio" className="mt-4 inline-block text-primary hover:underline">بازگشت به نمونه کارها</Link>
      </div>
    )
  }

  const comments = (item as any).comments ?? []
  const avgRating = typeof (item as any).rating === "number" ? (item as any).rating.toFixed(1) : null

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-background to-muted/30 py-8 sm:py-10" dir="rtl">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link href="/portfolio" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-4">
          <ArrowLeft className="size-4" />
          نمونه کارها
        </Link>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="relative aspect-video overflow-hidden rounded-2xl bg-muted">
            {item.images[0] ? (
              <Image src={item.images[0]} alt={item.title} fill className="object-cover" sizes="(max-width: 768px) 100vw, 50vw" priority />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <Icon name="Image" size={40} className="text-muted-foreground/40" />
              </div>
            )}
          </div>

          <div className="flex flex-col gap-4">
            <div>
              <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">{item.category}</span>
              <h1 className="mt-2 text-2xl font-bold">{item.title}</h1>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{item.fullDescription}</p>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5" />{item.location}</span>
              <span className="inline-flex items-center gap-1.5"><Calendar className="size-3.5" />{item.date}</span>
              <span className="inline-flex items-center gap-1.5"><Icon name="UserRound" size={14} />{item.technician}</span>
            </div>

            <div className="flex items-center justify-between rounded-xl border p-4">
              <div className="flex items-center gap-1.5 text-amber-600">
                <Star className="w-5 h-5 fill-amber-500 text-amber-500" />
                <span className="text-sm font-semibold">{avgRating ?? "—"}</span>
                <span className="text-xs text-muted-foreground">({comments.length} نظر)</span>
              </div>
              <Link href="#نظرات" className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline">
                <MessageSquare className="size-3.5" />
                مشاهده نظرات
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {item.results.map((r) => (
                <div key={r} className="rounded-xl border bg-card p-3 text-sm">{r}</div>
              ))}
            </div>
          </div>
        </div>

        <section id="نظرات" className="mt-10">
          <h2 className="text-xl font-bold mb-3">نظرات مشتریان</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {comments.map((c: any, idx: number) => (
              <div key={idx} className="rounded-2xl border bg-card p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-sm">{c.author}</div>
                    <div className="text-xs text-muted-foreground">{c.date}</div>
                  </div>
                  {c.rating != null && (
                    <div className="flex items-center gap-1 text-sm text-amber-600">
                      <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                      <span>{c.rating}/5</span>
                    </div>
                  )}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{c.text}</p>
              </div>
            ))}
            {comments.length === 0 && <p className="text-sm text-muted-foreground">هنوز نظری ثبت نشده است.</p>}
          </div>
        </section>
      </div>
    </div>
  )
}