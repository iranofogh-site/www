import { Metadata } from "next"
import Link from "next/link"
import { portfolioItems } from "@/data/portfolio"
import { ArrowLeft, MessageSquare } from "lucide-react"

type PageProps = {
  params: { slug: string }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const item = portfolioItems.find((p) => p.slug === params.slug)
  if (!item) return { title: "نظرات | 404" }
  return { title: `نظرات ${item.title} | ایران افق` }
}

export default function PortfolioCommentsPage({ params }: PageProps) {
  const item = portfolioItems.find((p) => p.slug === params.slug)
  if (!item) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center" dir="rtl">
        <h1 className="text-2xl font-bold">نمونه کار پیدا نشد</h1>
        <Link href="/portfolio" className="mt-4 inline-block text-primary hover:underline">بازگشت به نمونه کارها</Link>
      </div>
    )
  }

  const comments = (item as any).comments ?? []

  return (
    <div className="mx-auto max-w-3xl px-4 py-10" dir="rtl">
      <Link href={`/portfolio/${item.slug}#نظرات`} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-4">
        <ArrowLeft className="size-4" />
        بازگشت به جزئیات
      </Link>
      <h1 className="text-2xl font-bold mb-1">نظرات</h1>
      <p className="text-muted-foreground mb-6">{item.title}</p>

      <div className="space-y-4">
        {comments.map((c: any, idx: number) => (
          <div key={idx} className="rounded-xl border bg-card p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-sm">{c.author ?? 'کاربر'}</div>
                <div className="text-xs text-muted-foreground">{c.date ?? ''}</div>
              </div>
              {c.rating != null && (
                <div className="text-sm text-amber-600">{c.rating}/5</div>
              )}
            </div>
            <p className="mt-2 text-sm leading-relaxed">{c.text}</p>
          </div>
        ))}
        {comments.length === 0 && (
          <p className="text-sm text-muted-foreground">هنوز نظری ثبت نشده است.</p>
        )}
      </div>
    </div>
  )
}