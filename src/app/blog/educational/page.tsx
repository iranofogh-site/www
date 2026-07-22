import { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { blogArticles } from "@/data/blog"
import { Icon } from "@/components/icon"
import { cn, toPersianDigits } from "@/lib/utils"
import { getBlogArticleImages } from "@/lib/blog-utils"

export const metadata: Metadata = {
  title: "مطالب آموزشی | ایران افق",
  description: "آموزش‌های گام به گام و نکات کاربردی در زمینه تجهیزات حرفه‌ای.",
}

export default function EducationalPage() {
  const articles = blogArticles.filter((a) => a.isEducational)

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-background to-muted/30 py-12" dir="rtl">
      <section className="relative mx-auto mb-10 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            <span className="bg-gradient-to-r from-primary to-violet-600 bg-clip-text text-transparent">
               مطالب آموزشی
            </span>
          </h1>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article, idx) => {
            const IconComp = article.icon || "FileText"
            const images = getBlogArticleImages(article.slug, idx, article.images)
            return (
              <Link
                key={article.id}
                href={`/blog/${article.slug}`}
                className="group relative flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-all hover:shadow-lg"
              >
                {images[0] ? (
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-muted">
                    <Image
                      src={images[0]}
                      alt={article.title}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-[16/9] w-full items-center justify-center bg-muted">
                    <Icon name="FileText" size={40} className="text-muted-foreground/40" />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                      {article.category}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Icon name="Clock" size={13} />
                      {toPersianDigits(article.readTime)} دقیقه
                    </span>
                  </div>

                  <div className="mb-3 flex items-center gap-3">
                    <div className={cn("rounded-lg bg-gradient-to-br p-2 text-white", article.color)}>
                      <Icon name={article.icon || "FileText"} size={18} />
                    </div>
                    <h3 className="text-base font-bold leading-snug group-hover:text-primary transition-colors line-clamp-2">
                      {article.title}
                    </h3>
                  </div>

                  <p className="mb-4 flex-1 text-sm text-muted-foreground leading-relaxed line-clamp-2">
                    {article.excerpt}
                  </p>

                  <div className="mt-auto flex items-center justify-between border-t pt-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-muted text-xs font-bold">
                        {article.author.charAt(0)}
                      </div>
                      <span className="text-xs font-semibold">{article.author}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">{article.date}</span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {article.tags.slice(0, 2).map((tag) => (
                      <span key={tag} className="rounded-md bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            )
          })}
        </div>

        {articles.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
            <Icon name="BookOpen" size={48} className="mb-4 opacity-50" />
            <p className="text-sm">مقاله آموزشی‌ای در حال حاضر موجود نیست</p>
          </div>
        )}
      </section>
    </div>
  )
}
