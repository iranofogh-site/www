"use client"

import { ChevronDown, HelpCircle, BookOpen, MessageSquare, LifeBuoy } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { ROLE_LABELS } from "@/lib/rbac"

type Role = "superadmin" | "admin" | "editor" | "viewer" | string

const SECTIONS = [
  {
    id: "dashboard",
    label: "داشبورد",
    icon: BookOpen,
    short: "نمای کلی از وضعیت فروشگاه",
    audience: ["superadmin", "admin", "editor", "viewer"],
    usage: [
      "از این بخش به سرعت آمار کل مانند تعداد محصولات، سفارش‌ها، کاربران و درآمد را ببینید.",
      "اگر کارت «درآمد ۳۰ روز اخیر» وجود داشت، تغییرات را با نوار پیش‌روی مشاهده کنید.",
      "در صورت نوسانات더م، به تب «گزارشات» بروید.",
      "وقتی هر بخش با خطا مواجه شد، پیام خطاizi باز می‌شود. ابتدا اتصال اینترنت را بررسی کنید و سپس صفحه را رفرش نمایید.",
    ],
    tip: "اگر فقط نیاز به مشاهده آمار دارید، از نقش «بازدیدکننده» استفاده کنید تا تنظیمات قفل نشود.",
  },
  {
    id: "products",
    label: "محصولات",
    icon: BookOpen,
    short: "مدیریت محصولات و موجودی",
    audience: ["superadmin", "admin", "editor"],
    usage: [
      "برای افزودن محصول جدید روی «افزودن محصول» کلیک کنید.",
      "در فرم محصول، دسته‌بندی، قیمت، موجودی و تصاویر اصلی را تکمیل کنید.",
      "اگر محصول دارای.props یا گزینه‌های اضافی است، از تب «ویژگی‌ها» استفاده کنید.",
      "برای حذف گروهی، محصولات را انتخاب کنید و از «حذف گروهی» استفاده نمایید.",
      "قراردادن عکس اصلی به‌صورت square بهتر دیده می‌شود.",
    ],
    tip: "پیشنهاد می‌کنیم حداقل عکس اصلی + ۲ عکس گالری را آپلود کنید.",
  },
  {
    id: "orders",
    label: "سفارش‌ها",
    icon: BookOpen,
    short: "پیگیری و به‌روزرسانی سفارش‌ها",
    audience: ["superadmin", "admin", "editor"],
    usage: [
      "از این بخش سفارش‌های دریافتی را ببینید و وضعیت آن‌ها را تغییر دهید.",
      "برای ارسال سفارش، وضعیت را به \"ارسال شده\" تغییر دهید و شماره‌پیگیری را ثبت کنید.",
      "در صورت نیاز به اصلاح قیمت یا کالا، به «سفارش‌ها» بروید.",
      "می‌توانید سفارش‌ها را بر اساس تاریخ، وضعیت یا مشتری فیلتر کنید.",
    ],
    tip: "تغییر وضعیت سفارش به مشتری اطلاع داده می‌شود.",
  },
  {
    id: "customers",
    label: "مشتریان",
    icon: BookOpen,
    short: "لیست کاربران و مشتریان",
    audience: ["superadmin", "admin"],
    usage: [
      "لیست کاربران ثبت‌نامی و مشتریان را ببینید.",
      "برای نمایش سوابق خرید یک کاربر، روی نام او کلیک کنید.",
      "در صورت نیاز، وضعیت کاربر را تغییر دهید.",
    ],
    tip: "برای امنیت بیشتر، رمزهای عبور به‌صورت هش ذخیره می‌شوند.",
  },
  {
    id: "support",
    label: "پشتیبانی",
    icon: MessageSquare,
    short: "تیکت‌ها، پیام‌ها و نظرات",
    audience: ["superadmin", "admin", "editor"],
    usage: [
      "تیکت‌های پشتیبانی را ببینید و پاسخ دهید.",
      "پیام‌های تماس با ما را بررسی و علامت‌گذاری کنید.",
      "نظرات ارسال‌شده را تایید یا رد کنید.",
    ],
    tip: "پاسخ به تیکت‌ها از طریق ایمیل یا اعلان در پنل امکان‌پذیر است.",
  },
  {
    id: "discounts",
    label: "کدهای تخفیف",
    icon: BookOpen,
    short: "مدیریت کدهای تخفیف و کوپن",
    audience: ["superadmin", "admin"],
    usage: [
      "کد تخفیف جدید بسازید و محدودیت استفاده را تعیین کنید.",
      "تاریخ شروع و پایان را وارد کنید.",
      "برای تخفیف درصدی یا مبلغ ثابت، گزینه مربوطه را انتخاب کنید.",
    ],
    tip: "برای کمپین‌های کوتاه، تاریخ انقضا را کوتاه‌تر از ۲۴ ساعت نگذارید.",
  },
  {
    id: "flash-sales",
    label: "تخفیف شگفت‌انگیز",
    icon: BookOpen,
    short: "برنامه‌ریزی زمان‌بندی‌شده تخفیف‌ها",
    audience: ["superadmin", "admin"],
    usage: [
      "شعبه flash-sales را ایجاد یا ویرایش کنید.",
      "زمان شروع و پایان را تنظیم کنید.",
      "محصولات مورد نظر را به شعبه اضافه کنید.",
    ],
    tip: "تخفیف‌های بسیار طولانی ممکن است تعامل کاربر را کاهش دهند.",
  },
  {
    id: "blog",
    label: "وبلاگ",
    icon: BookOpen,
    short: "نوشتن و مدیریت مقالات",
    audience: ["superadmin", "admin", "editor"],
    usage: [
      "مقاله جدید ایجاد کنید.",
      "از عنوان جذاب، خلاصه و تصاویر مرتبط استفاده کنید.",
      "مقاله را در یک دسته‌بندی قرار دهید و منتشر کنید.",
    ],
    tip: "برای سئو بهتر، کلمات کلیدی را در عنوان و خلاصه بگنجانید.",
  },
  {
    id: "content",
    label: "محتوا",
    icon: BookOpen,
    short: "مدیریت صفحات و محتوای سایت",
    audience: ["superadmin", "admin", "editor"],
    usage: [
      "صفحه‌های ثابت مانند «درباره ما» و «تماس با ما» را ویرایش کنید.",
      "محتوای sections مختلف سایت را به‌روزرسانی کنید.",
    ],
    tip: "محتوای به‌روز، به افزایش اعتماد مشتری کمک می‌کند.",
  },
  {
    id: "categories",
    label: "دسته‌بندی‌ها",
    icon: BookOpen,
    short: "ساختار طبقه‌بندی محصولات",
    audience: ["superadmin", "admin", "editor"],
    usage: [
      "دسته‌بندی جدید بسازید.",
      "زیرمجموعه‌ها را برای مرتب‌سازی بهتر ایجاد کنید.",
      "برای محصولات مرتبط از یک دسته‌بندی واحد استفاده کنید.",
    ],
    tip: "ساختار ساده و منطقی، تجربه خرید را بهبود می‌دهد.",
  },
  {
    id: "tags",
    label: "برچسب‌ها",
    icon: BookOpen,
    short: "برچسب‌های فیلتر و جستجو",
    audience: ["superadmin", "admin", "editor"],
    usage: [
      "برچسب‌های پرکاربرد را ایجاد کنید.",
      "برچسب‌ها را به محصولات متصل کنید.",
    ],
    tip: "برچسب‌ها باید کوتاه و قابل فهم باشند.",
  },
  {
    id: "inventory",
    label: "انبار",
    icon: BookOpen,
    short: "مدیریت موجودی و داخلی",
    audience: ["superadmin", "admin", "editor"],
    usage: [
      "موجودی کالاها را به‌روز کنید.",
      "هشدار کمبود موجودی را بررسی کنید.",
      "برایржа movements جدید، تنخواب انبار را ثبت کنید.",
    ],
    tip: "بررسی منظم موجودی از قطع تأمین جلوگیری می‌کند.",
  },
  {
    id: "marketing",
    label: "بازاریابی",
    icon: BookOpen,
    short: "شات چت و رفرال",
    audience: ["superadmin", "admin"],
    usage: [
      "پیام‌های بازاریابی برنامه‌ریزی کنید.",
      "کارت‌های هدیه و رفرال را فعال کنید.",
    ],
    tip: "پیام‌های کوتاه و هدفمند بازده بهتری دارند.",
  },
  {
    id: "ai",
    label: "دستیار هوشمند",
    icon: BookOpen,
    short: "تنظیمات هوش مصنوعی و چت‌بات",
    audience: ["superadmin", "admin"],
    usage: [
      "پاسخ‌های چت‌بات را ویرایش کنید.",
      "প্র Leicester and behavior را تنظیم کنید.",
    ],
    tip: "پاسخ‌های خود را با نمونه‌های واقعی تست کنید.",
  },
  {
    id: "analytics",
    label: "گزارشات",
    icon: BookOpen,
    short: "آمار و تحلیل فروش",
    audience: ["superadmin", "admin"],
    usage: [
      "گزارش درآمد و سفارش‌ها را ببینید.",
      "محصولات کم‌موجود را شناسایی کنید.",
      "وضعیت سفارش‌ها را بررسی کنید.",
    ],
    tip: "این بخش برای تصمیم‌گیری‌های سریع مناسب است.",
  },
  {
    id: "settings",
    label: "تنظیمات",
    icon: BookOpen,
    short: "پیکربندی کلی سایت و پنل",
    audience: ["superadmin", "admin"],
    usage: [
      "اطلاعات کلی فروشگاه را ویرایش کنید.",
      " تنظیمات پرداخت، حمل و نقل و مالی را به‌روز کنید.",
      "تغییرات را به‌صورت جداگانه ذخیره کنید.",
    ],
    tip: "پس از تغییرات مهم، کش سیستم را پاک کنید.",
  },
  {
    id: "theme",
    label: "قالب و ظاهر",
    icon: BookOpen,
    short: "شخصی‌سازی ظاهر سایت",
    audience: ["superadmin", "admin"],
    usage: [
      "رنگ، فونت و Layout سایت را تغییر دهید.",
      "اسلایدرها و بنرهای ویژه را مدیریت کنید.",
    ],
    tip: "تغییرات قالب ممکن است چند دقیقه طول بکشد.",
  },
  {
    id: "security",
    label: "امنیت",
    icon: BookOpen,
    short: "حفاظت و کنترل دسترسی",
    audience: ["superadmin", "admin"],
    usage: [
      "گزارشات ورود را بررسی کنید.",
      "دسترسی‌های نقش‌ها را مدیریت کنید.",
      "خطاهای امنیتی را رصد کنید.",
    ],
    tip: "از فعال بودن احراز هویت دو عاملی استفاده کنید.",
  },
  {
    id: "system",
    label: "سیستم",
    icon: BookOpen,
    short: "پشتیبان‌گیری و نگهداری",
    audience: ["superadmin", "admin"],
    usage: [
      "از پایگاه داده نسخه پشتیبان بگیرید.",
      "وضعیت سیستم و سرویس‌ها را بررسی کنید.",
      "لاگ‌های مهم را بررسی کنید.",
    ],
    tip: "پشتیبان‌گیری منظم برای بازیابی ضروری است.",
  },
  {
    id: "operations",
    label: "عملیات",
    icon: BookOpen,
    short: "عملیات گروهی و واردات",
    audience: ["superadmin", "admin"],
    usage: [
      "واردات گروهی محصولات را انجام دهید.",
      "اقدامات گروهی روی سفارش یا محصولات را اجرا کنید.",
    ],
    tip: "قبل از عملیات گروهی، فایل ورودی را با نمونه چک کنید.",
  },
]

function SectionCard({ section }: { section: typeof SECTIONS[number] }) {
  const itemId = `help-${section.id}`

  return (
    <Card className="border-slate-200 bg-white">
      <Accordion type="single" collapsible className="w-full">
        <AccordionItem value={itemId} className="border-0">
          <AccordionTrigger className="flex w-full items-center justify-between gap-3 px-4 py-3 text-right hover:no-underline">
            <div className="flex items-center gap-3">
              <section.icon className="h-5 w-5 text-slate-600" />
              <div className="space-y-0.5">
                <p className="text-sm font-semibold text-slate-900">{section.label}</p>
                <p className="text-xs text-muted-foreground">{section.short}</p>
              </div>
            </div>
            <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
              <Badge variant="secondary" className="text-[10px]">
                {section.audience.length === 4 ? "همه نقش‌ها" : section.audience.join("، ")}
              </Badge>
              <ChevronDown className="h-4 w-4 text-slate-500" />
            </div>
          </AccordionTrigger>
          <AccordionContent className="space-y-3 border-t border-slate-100 px-4 py-3 text-sm text-slate-700">
            <ul className="list-disc space-y-2 pr-5">
              {section.usage.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
              <span className="font-semibold text-slate-800">نکته: </span>
              {section.tip}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </Card>
  )
}

export function AdminHelp() {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-center gap-2 text-xl font-bold text-slate-900">
        <LifeBuoy className="h-5 w-5" />
        راهنمای پنل مدیریت
      </div>

      <Card className="border-slate-200 bg-slate-50/60">
        <CardContent className="flex flex-col gap-2 p-4 text-sm text-slate-700">
          <p>هر کارت مربوط به یک بخش از پنل مدیریت است. روی عنوان کلیک کنید تا خلاصه، مراحل کاربری و نکته عملی آن بخش نمایش داده شود.</p>
          <p>اگر به کمک بیشتری نیاز دارید، به ادمین ارشد مراجعه کنید.</p>
        </CardContent>
      </Card>

      <div className="grid gap-3">
        {SECTIONS.map((section) => (
          <SectionCard key={section.id} section={section} />
        ))}
      </div>

      <Card className="border-slate-200 bg-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm">
            <HelpCircle className="h-4 w-4" />
            پرسش‌های متداول
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-slate-700">
          <p>• چطور محصول جدید اضافه کنم؟ → از تب «محصولات» استفاده کنید.</p>
          <p>• سفارش را چطور تغییر وضعیت دهم؟ → به «سفارش‌ها» بروید و روی سفارش کلیک کنید.</p>
          <p>• گزارش فروش را چطور ببینم؟ → به «گزارشات» بروید.</p>
          <p>• مشتری را چطور حذف کنم؟ → در «مشتریان» روی کاربر کلیک کنید.</p>
        </CardContent>
      </Card>
    </div>
  )
}
