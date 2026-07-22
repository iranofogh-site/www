import { Metadata } from "next"
import Link from "next/link"
import { HowToSchema, ArticleSchema, BreadcrumbListSchema } from "@/components/seo/structured-data"

export const metadata: Metadata = {
  title: "راهنمای خرید ویدئو پروژکتور | ایران افق",
  description:
    "در این راهنما یاد می‌گیرید چگونه ویدئو پروژکتور مناسب نیاز، مکان، نور محیط و بودجه انتخاب کنید.",
  alternates: {
    canonical: "https://iranofogh.site/guides/how-to-choose-projector",
  },
}

export default function ChooseProjectorGuide() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8" dir="rtl">
      <HowToSchema
        name="خرید ویدئو پروژکتور مناسب"
        description="مراحل انتخاب پروژکتور بر اساس نیاز، مکان، رزولوشن، نور محیط و بودجه"
        steps={[
          { name: "تعیین هدف استفاده", text: "نیاز خود را بین خانگی، کاری، آموزشی یا بازاریابی مشخص کنید." },
          { name: "بررسی رزولوشن", text: "بین Full HD و 4K بر اساس محتوا و اندازه تصویر انتخاب کنید." },
          { name: "سنجش نور محیط", text: "برای محیط روشن ANSI lumen بالاتر و برای اتاق تاریک نور کمتر کافی است." },
          { name: "محاسبه فاصله و سایز تصویر", text: "فاصله دیوار/پنجره و اندازه تصویر را با throw ratio هماهنگ کنید." },
          { name: "مطابقت با بودجه", text: "گزینه‌های اپسون و اپتوما را مقایسه و قیمت نهایی را ارزیابی کنید." },
        ]}
      />
      <ArticleSchema
        title="راهنمای خرید ویدئو پروژکتور"
        excerpt="نکات عملی انتخاب پروژکتور اپسون و اپتوما بر اساس نوع استفاده، نور محیط، رزولوشن، بودجه و گارانتی."
        slug="/guides/how-to-choose-projector"
        publishedAt="2025-01-01"
        author="تیم ایران افق"
        category="راهنمای خرید"
        content="در این راهنما به بررسی معیارهای اصلی خرید ویدئو پروژکتور می‌پردازیم."
      />
      <BreadcrumbListSchema
        items={[
          { name: "صفحه اصلی", href: "/" },
          { name: "راهنماهای خرید", href: "/guides" },
          { name: "خرید ویدئو پروژکتور", href: "/guides/how-to-choose-projector" },
        ]}
      />

      <h1 className="mb-4 text-3xl font-bold">راهنمای خرید ویدئو پروژکتور</h1>
      <p className="mb-6 text-muted-foreground">
        انتخاب پروژکتور مناسب به تعیین هدف استفاده، نور محیط، رزولوشن، فاصله نصب و بودجه بستگی دارد.
      </p>

      <div className="space-y-6">
        <section>
          <h2 className="mb-2 text-xl font-semibold">۱. هدف استفاده را مشخص کنید</h2>
          <p className="text-muted-foreground">
            استفاده خانگی، کاری، آموزشی یا بازاریابی؛ هر کدام اولویت‌های متفاوتی دارند. برای کار تجاری brightness بالاتر توصیه می‌شود.
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-semibold">۲. رزولوشن و فناوری نمایش</h2>
          <p className="text-muted-foreground">
            Full HD برای اکثر استفاده‌ها کافی است و 4K برای سینمای خانگی/تجاری گزینه بهینه‌تری است.
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-semibold">۳. نور محیط و روشنایی (ANSI lumen)</h2>
          <p className="text-muted-foreground">
            هرچه محیط روشن‌تر باشد به لومن بالاتر نیاز دارید. برای اتاق نورگیر، 3000+ ANSI lumen توصیه می‌شود.
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-semibold">۴. فاصله نصب و اندازه تصویر</h2>
          <p className="text-muted-foreground">
            با محاسبه throw ratio و فاصله دیوار/پنجره، اندازه تصویر و مکان نصب را تعیین کنید.
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-semibold">۵. بودجه، گارانتی و پشتیبانی</h2>
          <p className="text-muted-foreground">
            بعد از مشخص کردن فناوری، بین برندهای اپسون و اپتوما مقایسه کنید و گارانتی/پشتیبانی را بررسی نمایید.
          </p>
        </section>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/category/projector" className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white">
          مشاهده پروژکتورها
        </Link>
        <Link href="/contact" className="rounded-xl border px-5 py-2.5 text-sm font-semibold hover:bg-muted">
          مشاوره رایگان
        </Link>
      </div>
    </div>
  )
}
