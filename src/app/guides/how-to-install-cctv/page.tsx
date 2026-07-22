import { Metadata } from "next"
import Link from "next/link"
import { HowToSchema, ArticleSchema, BreadcrumbListSchema } from "@/components/seo/structured-data"

export const metadata: Metadata = {
  title: "راهنمای نصب دوربین مداربسته | ایران افق",
  description:
    "مراحل انتخاب، Placement و نصب دوربین مداربسته داهوا و هایک ویژن برای محل کار، منزل و انبار.",
  alternates: {
    canonical: "https://iranofogh.site/guides/how-to-install-cctv",
  },
}

export default function InstallCctvGuide() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8" dir="rtl">
      <HowToSchema
        name="نصب دوربین مداربسته"
        description="مراحل انتخاب دوربین، تعیین محل نصب، کابل‌کشی، NVR تنظیمات اولیه"
        steps={[
          { name: "نیازسنجی", text: "نقشه محل، تعداد دوربین و نوع پوشش (داخلی/خارجی) را مشخص کنید." },
          { name: "انتخاب دوربین", text: "بین داهوا و هایک ویژن، بر اساس رزولوشن، دید شبانی، PoE و IP/Wi-Fi انتخاب کنید." },
          { name: "تعیین محل نصب", text: "برای مداخل، پارکینگ، انبار و راهرو محل مناسب را انتخاب و زاویه را تنظیم کنید." },
          { name: "کابل‌کشی و منابع", text: "کابل شبکه/برق را اجرا کنید و محل NVR را به‌صورت قابل دسترس قرار دهید." },
          { name: "پیکربندی", text: "NVR را فعال، IP دوربین‌ها را اسکن و ضبط/اطلاع‌رسانی را تنظیم کنید." },
        ]}
      />
      <ArticleSchema
        title="راهنمای نصب دوربین مداربسته"
        excerpt="مراحل عملی نصب سیستم CCTV با دوربین‌های داهوا و هایک ویژن شامل نیازسنجی، Placement، کابل‌کشی و پیکربندی NVR."
        slug="/guides/how-to-install-cctv"
        publishedAt="2025-01-02"
        author="تیم ایران افق"
        category="راهنمای نصب"
        content="در این راهنما مراحل نصب دوربین مداربسته را به صورت عملی و قدم به قدم بررسی می‌کنیم."
      />
      <BreadcrumbListSchema
        items={[
          { name: "صفحه اصلی", href: "/" },
          { name: "راهنماهای نصب", href: "/guides" },
          { name: "نصب دوربین مداربسته", href: "/guides/how-to-install-cctv" },
        ]}
      />

      <h1 className="mb-4 text-3xl font-bold">راهنمای نصب دوربین مداربسته</h1>
      <p className="mb-6 text-muted-foreground">
        نصب سیستم مداربسته نیاز به نیازسنجی، انتخاب تجهیزات، Placement، کابل‌کشی و پیکربندی دارد.
      </p>

      <div className="space-y-6">
        <section>
          <h2 className="mb-2 text-xl font-semibold">۱. نیازسنجی</h2>
          <p className="text-muted-foreground">
            تعداد دوربین، نوع نگهبندی داخلی/خارجی، میزان نور محیط و قابلیت دید شبانی را مشخص کنید.
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-semibold">۲. انتخاب دوربین</h2>
          <p className="text-muted-foreground">
            داهوا و هایک ویژن هر دو گزینه‌های قابل اعتماد هستند. مدل با PoE، IP/Wi-Fi و رزولوشن متناسب انتخاب شود.
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-semibold">۳. Placement</h2>
          <p className="text-muted-foreground">
            مداخل، پارکینگ، انبار و راهروها را پوشش دهید و از جهت نور مستقیم جلوگیری کنید.
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-semibold">۴. کابل‌کشی و منابع</h2>
          <p className="text-muted-foreground">
            کابل شبکه و برق را بدون ایجاد خطری اجرا کنید و محل NVR را در دسترس نگه دارید.
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-semibold">۵. پیکربندی NVR</h2>
          <p className="text-muted-foreground">
            NVR را فعال، دوربین‌ها را اسکن، زمان‌بندی ضبط و اعلان‌ها را تنظیم کنید.
          </p>
        </section>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/category/security" className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white">
          مشاهده دوربین‌ها
        </Link>
        <Link href="/contact" className="rounded-xl border px-5 py-2.5 text-sm font-semibold hover:bg-muted">
          درخواست نصب
        </Link>
      </div>
    </div>
  )
}
