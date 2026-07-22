import { Metadata } from "next"

export const metadata: Metadata = {
  title: "قوانین و مقررات | ایران افق | Iran Ofogh",
  description: "قوانین و مقررات استفاده از فروشگاه ایران افق | Iran Ofogh - ویدئو پروژکتور، دوربین مداربسته و قطعات کامپیوتر",
}

export default function TermsPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6">قوانین و مقررات</h1>
      
      <div className="prose prose-lg max-w-none dark:prose-invert">
        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-3">۱. پذیرش قوانین</h2>
          <p>
            استفاده از وب‌سایت ایران افق (iranofogh.site) به معنای پذیرش کامل قوانین و مقررات زیر است. 
            در صورت عدم توافق با این قوانین، لطفاً از استفاده خود خودداری کنید.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-3">۲. خرید و سفارش</h2>
          <ul className="list-disc pr-6 space-y-2">
            <li>تمامی قیمت‌ها به تومان هستند و شامل مالیات بر ارزش افزوده می‌شود.</li>
            <li>سفارشات پس از تأیید و پرداخت انجام می‌شوند.</li>
            <li>در صورت عدم موجودی کالا، طلبکار مطلع شده و امکان انتظار یا بازپرداخت وجه فراهم است.</li>
            <li>ارسال سفارشات برای شهرهای ایرانیان طی ۲ تا ۵ روز کاری انجام می‌شود.</li>
          </ul>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-3">۳. بازگشت و مرجوعی</h2>
          <ul className="list-disc pr-6 space-y-2">
            <li>کالاها را می‌توان در صورت عدم کارکرد در صفحه تولید برگرداند.</li>
            <li>مهلت بازگشت ۷ روز از تاریخ دریافت کالا است.</li>
            <li>کالاهای بازشده، آسیب دیده یا بدون بسته‌بندی اصلی غیرقابل مرجوعی هستند.</li>
            <li>هزینه ارسال در مرجوعی‌ها به عهده خریدار است.</li>
          </ul>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-3">۴. گارانتی و خدمات پس از فروش</h2>
          <p>
            تمامی محصولات با گارانتی رسمی تولیدکننده و فروشگاه ۱۸ ماهه همراه هستند.
            خدمات نصب و راه‌اندازی در صورت تمایل قابل تماس و استعلام هزینه است.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-3">۵. حریم خصوصی</h2>
          <p>
            اطلاعات شخصی شما محفوظ است و فقط برای پردازش سفارش و ارتباطات لازم استفاده می‌شود.
            از این اطلاعات برای ارسال پیامک یا ایمیل تبلیغاتی بدون رضایت شما استفاده نخواهد شد.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-3">۶. تغییرات در قوانین</h2>
          <p>
            ایران افق حق دارد قوانین را بدون اطلاع‌رسانی پیشاپیش تغییر دهد. 
            استفاده مداوم شما از سایت پس از تغییرات، پذیرش قوانین جدید است.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">۷. تماس با ما</h2>
          <p>
            برای هرگونه سؤال یا ابهام، با شماره ۰۲۱-۹۱۰۰۲۰۳۰ یا ایمیل info [at] iranofogh [dot] site تماس بگیرید.
          </p>
        </section>
      </div>
    </div>
  )
}