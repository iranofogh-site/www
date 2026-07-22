import { Metadata } from "next"
import Link from "next/link"
import { services } from "@/data/blog"
import { companyInfo } from "@/data/site-data"
import { Icon } from "@/components/icon"
import { Check, ArrowLeft, Phone, MessageCircle, Clock } from "lucide-react"
import { ServiceSchema, HowToSchema } from "@/components/seo/structured-data"

export const metadata: Metadata = {
  title: "خدمات | ایران افق",
  description:
    "خدمات تخصصی ایران افق شامل نصب و راه‌اندازی ویدئو پروژکتور، دوربین مداربسته، دوربین نظارتی اماکن ورزشی، برق خورشیدی و مشاوره رایگان در سراسر کشور.",
  alternates: {
    canonical: "https://iranofogh.site/services",
  },
}

export default function ServicesPage() {
  const serviceList = services.map((s) => ({ name: s.title, description: s.description }))

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-background to-muted/30 py-6 sm:py-10" dir="rtl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Service Schema */}
        <ServiceSchema services={serviceList} />
        <HowToSchema
          name="دریافت خدمات ایران افق"
          description="مراحل دریافت خدمات نصب، راه‌اندازی و مشاوره از ایران افق"
          steps={[
            { name: "انتخاب خدمت", text: "خدمات موردنظر را از لیست خدمات انتخاب کنید." },
            { name: "ثبت درخواست", text: "فرم درخواست خدمات را تکمیل کنید." },
            { name: "مشاوره", text: "کارشناسان با شما تماس گرفته و جزئیات را بررسی می‌کنند." },
            { name: "اجرای خدمات", text: "تیم فنی در محل نصب و راه‌اندازی را انجام می‌دهد." },
          ]}
        />

        {/* Header */}
        <div className="mb-12 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-green-600 px-4 py-1.5 text-sm font-bold text-white shadow-sm">
            <Icon name="Sparkles" size={16} />
            خدمات ایران افق
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
            <span className="bg-gradient-to-r from-primary to-violet-600 bg-clip-text text-transparent">
              تجربه‌ای کامل از خرید تا نصب
            </span>
          </h1>
          <p className="mt-2 max-w-2xl mx-auto text-muted-foreground">
            ایران افق علاوه بر ارائه محصولات اصل، خدمات تخصصی را برای اطمینان خاطر شما فراهم کرده است
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid gap-6 md:grid-cols-3 mb-16">
          {services.map((service) => (
            <div
              key={service.id}
              className="group relative flex flex-col overflow-hidden rounded-3xl border border-border/60 bg-card p-7 shadow-sm transition-all hover:shadow-xl hover:-translate-y-1"
            >
              <div
                className={`pointer-events-none absolute -top-20 -left-20 h-40 w-40 rounded-full bg-gradient-to-br ${service.color} opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-20`}
              />
              <div
                className={`relative mb-5 inline-flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br ${service.color} text-white shadow-lg`}
              >
                <Icon name={service.icon} size={30} />
              </div>
              <h2 className="mb-2 text-xl font-bold">{service.title}</h2>
              <p className="mb-5 text-sm leading-relaxed text-muted-foreground">{service.description}</p>
              <ul className="mb-6 space-y-2.5 flex-1">
                {service.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2.5 text-sm">
                    <span
                      className={`grid size-5 shrink-0 place-items-center rounded-full bg-gradient-to-br ${service.color} text-white`}
                    >
                      <Check className="size-3" />
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>
              <Link
                href={service.id === "consultation" ? "/contact" : "/contact"}
                className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-medium transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                {service.id === "consultation" ? "دریافت مشاوره رایگان" : "درخواست خدمات"}
                <ArrowLeft className="size-4" />
              </Link>
            </div>
          ))}
        </div>

        {/* Contact Info Section */}
        <div className="rounded-3xl border bg-card p-8 mb-16">
          <h2 className="text-2xl font-bold text-center mb-8">راه‌های ارتباطی</h2>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-muted/50">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Phone className="size-5" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">تلفن تماس</p>
                <p className="font-semibold">{companyInfo.phone}</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-muted/50">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-600">
                <MessageCircle className="size-5" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">پیام‌رسان</p>
                <p className="font-semibold">{companyInfo.mobile}</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-muted/50">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                <Clock className="size-5" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">ساعت کاری</p>
                <p className="font-semibold">{companyInfo.workingHours}</p>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/10 via-primary/5 to-violet-600/10 border p-8 md:p-12 text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">آماده ارائه خدمات به شما هستیم</h2>
          <p className="text-muted-foreground max-w-xl mx-auto mb-6">
            کارشناسان ما آماده‌اند تا شما را در انتخاب بهترین محصول و خدمات راهنمایی کنند
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              <MessageCircle className="size-4" />
              تماس با ما
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl border bg-card px-6 py-3 text-sm font-semibold hover:bg-muted transition-colors"
            >
              بازگشت به صفحه اصلی
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
