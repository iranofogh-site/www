import { notFound } from "next/navigation"
import { getPageBySlug } from "@/lib/pages"
import { getSiteSettings } from "@/lib/site-settings"
import type { Metadata } from "next"
import { generateAboutMetadata } from "@/lib/seo"
import { WebPageSchema } from "@/components/seo/structured-data"

export const dynamic = "force-dynamic"

export const metadata: Metadata = generateAboutMetadata()

export default async function AboutPage() {
  const page = getPageBySlug("about")
  const settings = getSiteSettings()
  if (!page || page.status !== "published") notFound()
  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <WebPageSchema title="درباره ایران افق | Iran Ofogh" description="معرفی فروشگاه تخصصی ایران افق" slug="/about" />
      <h1 className="mb-6 text-3xl font-bold">{page.title}</h1>
      <div className="prose prose-lg max-w-none dark:prose-invert">
        <div dangerouslySetInnerHTML={{ __html: page.content }} />
        <section className="mt-8">
          <h2 className="text-xl font-semibold mb-3">تماس با ما</h2>
          <div className="not-prose space-y-1 text-sm">
            <p><strong>آدرس:</strong> {settings.contactAddress}</p>
            <p><strong>تلفن:</strong> {settings.contactPhone}</p>
            <p><strong>ایمیل:</strong> {settings.contactEmail}</p>
            <p><strong>ساعت کاری:</strong> {settings.workingHours}</p>
          </div>
        </section>
        <section>
          <h2 className="text-xl font-semibold mb-3">شبکه‌های اجتماعی</h2>
          <p>ما را در شبکه‌های اجتماعی دنبال کنید تا از جدیدترین محصولات و تخفیف‌ها مطلع شوید.</p>
        </section>
      </div>
    </div>
  )
}