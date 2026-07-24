import { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { blogArticles } from "@/data/blog"
import { Icon } from "@/components/icon"
import { ChevronRight } from "lucide-react"
import { cn, toPersianDigits } from "@/lib/utils"
import { getBlogArticleImages } from "@/lib/blog-utils"
import { BlogImageGallery } from "@/components/blog-image-gallery"
import { BlogPostingSchema } from "@/components/seo/structured-data"
import { generateBlogMetadata } from "@/lib/seo"

interface BlogPageProps {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  return blogArticles.map((a) => ({ slug: a.slug }))
}

export async function generateMetadata({ params }: BlogPageProps): Promise<Metadata> {
  const { slug } = await params
  const article = blogArticles.find((a) => a.slug === slug)
  if (!article) return { title: "مقاله یافت نشد | ایران افق | Iran Ofogh", alternates: { canonical: "https://iranofogh.site/blog" } }
  const heroImages = getBlogArticleImages(
    article.slug,
    blogArticles.findIndex((a) => a.id === article.id),
    article.images,
  )
  return generateBlogMetadata({
    title: article.title,
    excerpt: article.excerpt,
    image: heroImages[0],
    slug: article.slug,
    publishedAt: article.date,
    author: article.author,
    category: article.category,
    readTime: `${article.readTime} دقیقه`,
  })
}

export default async function BlogDetailPage({ params }: BlogPageProps) {
  const { slug } = await params
  const article = blogArticles.find((a) => a.slug === slug)
  if (!article) return notFound()

  const heroImages = getBlogArticleImages(article.slug, blogArticles.findIndex((a) => a.id === article.id), article.images)
  const hero = heroImages[0] ?? "/images/blog/default-cover.svg"

  const paragraphs = article.content.trim()
    ? article.content.split("\n")
    : [article.excerpt || "متن این مقاله به زودی منتشر خواهد شد."]

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30" dir="rtl">
      <BlogPostingSchema
        article={{
          title: article.title,
          excerpt: article.excerpt,
          image: heroImages[0],
          slug: article.slug,
          publishedAt: article.date,
          author: article.author,
          category: article.category,
          readTime: `${article.readTime} دقیقه`,
          content: article.content.slice(0, 1000),
        }}
      />
      <BlogPostingSchema
        article={{
          title: article.title,
          excerpt: article.excerpt,
          image: heroImages[0],
          slug: article.slug,
          publishedAt: article.date,
          author: article.author,
          category: article.category,
          content: article.content.slice(0, 1000),
        }}
      />
      <article className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">

        {/* Back to blog */}
        <Link
          href="/blog"
          className="mb-6 inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-primary/40 hover:text-primary"
        >
          <ChevronRight className="size-4" />
          بازگشت به وبلاگ
        </Link>

        {/* Hero image */}
        <div className="relative mb-8 aspect-[16/9] w-full overflow-hidden rounded-2xl max-w-4xl mx-auto">
          <Image
            src={hero}
            alt={article.title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 768px"
            priority
          />
        </div>

        {/* Header */}
        <header className="mb-8">
          <div className="mb-4 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              {article.category}
            </span>
            <span className="flex items-center gap-1">
              <Icon name="Clock" size={13} />
              {toPersianDigits(article.readTime)} دقیقه مطالعه
            </span>
            <span>{article.date}</span>
          </div>

          <h1 className="text-2xl font-bold leading-tight sm:text-3xl">{article.title}</h1>

          <div className="mt-4 flex items-center gap-3 border-b pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-sm font-bold">
              {article.author.charAt(0)}
            </div>
            <p className="text-sm font-semibold">{article.author}</p>
          </div>
        </header>

        {/* Excerpt / intro */}
        <div className="mb-10 rounded-2xl bg-primary/5 p-6 text-base leading-relaxed text-foreground/80 border-r-4 border-primary">
          {article.excerpt}
        </div>

        {/* Image gallery */}
        <BlogImageGallery
          images={heroImages}
          title={article.title}
        />

        {/* Content */}
        <div className="prose prose-neutral max-w-none mb-12">
          {paragraphs.map((para, i) => (
            <p key={i} className="mb-4 text-base leading-8 text-foreground/90">
              {para}
            </p>
          ))}
        </div>

        {/* Tags */}
        <div className="mb-12 flex flex-wrap gap-2">
          {article.tags.slice(0, 2).map((tag) => (
            <span key={tag} className="rounded-md bg-muted px-3 py-1 text-xs text-muted-foreground">
              #{tag}
            </span>
          ))}
        </div>

        {/* Navigation between articles */}
        <nav className="rounded-2xl border bg-card p-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {(() => {
              const idx = blogArticles.findIndex((a) => a.id === article.id)
              const prev = blogArticles[idx - 1]
              const next = blogArticles[idx + 1]
              return (
                <>
                  {prev ? (
                    <Link
                      href={`/blog/${prev.slug}`}
                      className="flex items-center gap-3 rounded-xl border p-4 transition-colors hover:border-primary/50"
                    >
                      <div className={cn("rounded-lg bg-gradient-to-br p-2 text-white", prev.color)}>
                        <Icon name={prev.icon || "FileText"} size={20} />
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">مقاله قبلی</p>
                        <p className="text-sm font-semibold line-clamp-1">{prev.title}</p>
                      </div>
                    </Link>
                  ) : (
                    <span />
                  )}
                  {next ? (
                    <Link
                      href={`/blog/${next.slug}`}
                      className="flex items-center gap-3 rounded-xl border p-4 transition-colors hover:border-primary/50 text-left"
                    >
                      <div className={cn("rounded-lg bg-gradient-to-br p-2 text-white", next.color)}>
                        <Icon name={next.icon || "FileText"} size={20} />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">مقاله بعدی</p>
                        <p className="text-sm font-semibold line-clamp-1">{next.title}</p>
                      </div>
                    </Link>
                  ) : (
                    <span />
                  )}
                </>
              )
            })()}
          </div>
        </nav>

        {/* Related posts */}
        {(() => {
          const related = blogArticles
            .filter((a) => a.id !== article.id)
            .slice(0, 3)
          if (related.length === 0) return null
          return (
            <section className="mt-12">
              <h2 className="mb-4 text-lg font-bold">مطالب مرتبط</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((rel, i) => {
                  const relImages = getBlogArticleImages(
                    rel.slug,
                    blogArticles.findIndex((a) => a.id === rel.id),
                    rel.images,
                  )
                  return (
                    <Link
                      key={rel.id}
                      href={`/blog/${rel.slug}`}
                      className="group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-all hover:shadow-lg"
                    >
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-muted">
                        {relImages[0] ? (
                          <Image
                            src={relImages[0]}
                            alt={rel.title}
                            fill
                            className="object-cover transition-transform duration-300 group-hover:scale-105"
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-muted">
                            <Icon name="FileText" size={32} className="text-muted-foreground/40" />
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col p-4">
                        <span className="mb-2 self-start rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">
                          {rel.category}
                        </span>
                        <h3 className="text-sm font-bold leading-snug group-hover:text-primary transition-colors line-clamp-2">
                          {rel.title}
                        </h3>
                      </div>
                    </Link>
                  )
                })}
              </div>
            </section>
          )
        })()}
      </article>
    </div>
  )
}
