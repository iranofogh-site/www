import { Metadata } from "next"

export const metadata: Metadata = {
  title: "حریم خصوصی | ایران افق | Iran Ofogh",
  description: "سیاست حریم خصوصی فروشگاه ایران افق | Iran Ofogh - اطلاعیه درباره جمع‌آوری و استفاده از اطلاعات شخصی",
}

export default function PrivacyPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6">سیاست حریم خصوصی</h1>
      
      <div className="prose prose-lg max-w-none dark:prose-invert">
        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-3">۱. اطلاعات جمع‌آوری‌شده</h2>
          <p>
            ایران افق در حین استفاده شما از وب‌سایت، اطلاعات زیر را جمع‌آوری می‌کند:
          </p>
          <ul className="list-disc pr-6 space-y-2">
            <li>اطلاعات شخصی (نام، ایمیل، شماره تماس) برای پردازش سفارش</li>
            <li>آدرس IP و داده‌های مرورگر برای بهبود عملکرد سایت</li>
            <li>داده‌های تجاری (سبد خرید، علاقه‌مندی‌ها) برای تجربه کاربری بهتر</li>
          </ul>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-3">۲. استفاده از اطلاعات</h2>
          <p>
            اطلاعات جمع‌آوری‌شده فقط برای موارد زیر استفاده می‌شود:
          </p>
          <ul className="list-disc pr-6 space-y-2">
            <li>پردازش و تحویل سفارشات</li>
            <li>ارتباط با شما درباره سفارش (اختیاری)</li>
            <li>بهبود عملکرد وب‌سایت</li>
            <li>نمایش محصولات پیشنهادی مرتبط</li>
          </ul>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-3">۳. اشتراک‌گذاری اطلاعات</h2>
          <p>
            ایران افق اطلاعات شخصی شما را با اشتراک‌گذاری با شخص ثالث یا استفاده تجاری عمدتاً دخالت نمی‌کند، مگر در موارد زیر:
          </p>
          <ul className="list-disc pr-6 space-y-2">
            <li>درخواست قانونی از مراجع ذی‌صلاح</li>
            <li>محافظت از حقوق و دارایی‌های ایران افق</li>
            <li>در صورت فروش یا ادغام شرکت، اطلاعات به طلب‌کننده منتقل می‌شود</li>
          </ul>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-3">۴. کوکی‌ها و فناوری‌های مشابه</h2>
          <p>
            وب‌سایت از کوکی‌ها (Cookies) و فناوری‌های مشابه برای:
          </p>
          <ul className="list-disc pr-6 space-y-2">
            <li>ذخیره ترجیحات کاربر (تم، زبان)</li>
            <li>نگهداری سبد خرید</li>
            <li>تحلیل بازدیدها (Google Analytics)</li>
          </ul>
          <p>
            می‌توانید تنظیمات کوکی‌ها را در مرورگر خود کنترل کنید.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-3">۵. حفاظت از اطلاعات</h2>
          <p>
            ایران افق از تدابیر فنی و مدیریتی زیر برای حفاظت از اطلاعات استفاده می‌کند:
          </p>
          <ul className="list-disc pr-6 space-y-2">
            <li>رمزنگاری SSL/TLS برای انتقال داده‌ها</li>
            <li>ذخیره امن رمز عبور‌ها (bcrypt)</li>
            <li>دسترسی محدود به داده‌های حساس</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">۶. تماس با ما</h2>
          <p className="text-xs text-muted-foreground">
            ایمیل‌ها در تصویر نمایش داده می‌شوند تا از ربات‌های اسپم محافظت شوند.
            برای سؤالات حریم خصوصی، از صفحه تماس با ما اقدام کنید.
          </p>
        </section>
      </div>
    </div>
  )
}