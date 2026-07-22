import Link from "next/link"
import { WifiOff } from "lucide-react"
import type { Metadata } from "next"
import { RetryButton } from "./retry-button"

export const metadata: Metadata = {
  title: "آفلاین | ایران افق",
  robots: { index: false, follow: false },
}

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <div className="mx-auto max-w-md">
        <div className="mb-6 flex justify-center">
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-blue-100">
            <WifiOff className="h-12 w-12 text-blue-600" />
          </div>
        </div>

        <h1 className="mb-3 text-2xl font-bold text-gray-900">
          اتصال اینترنت برقرار نیست
        </h1>

        <p className="mb-8 text-gray-600">
          لطفاً اتصال اینترنت خود را بررسی کنید و دوباره تلاش کنید.
          برخی از بخش‌های سایت ممکن است به صورت آفلاین در دسترس باشند.
        </p>

        <div className="space-y-3">
          <RetryButton />

          <Link
            href="/"
            className="inline-flex w-full items-center justify-center rounded-lg border border-gray-300 bg-white px-6 py-3 text-gray-700 shadow-sm transition hover:bg-gray-50"
          >
            صفحه اصلی
          </Link>
        </div>

        <div className="mt-10 border-t pt-8">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            بخش‌های قابل دسترس آفلاین
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/products"
              className="rounded-lg border bg-white p-4 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
            >
              محصولات
            </Link>
            <Link
              href="/blog"
              className="rounded-lg border bg-white p-4 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
            >
              وبلاگ
            </Link>
            <Link
              href="/about"
              className="rounded-lg border bg-white p-4 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
            >
              درباره ما
            </Link>
            <Link
              href="/contact"
              className="rounded-lg border bg-white p-4 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
            >
              تماس با ما
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
