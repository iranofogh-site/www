import Link from "next/link"

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="text-center space-y-6 max-w-md">
        <div className="relative inline-block">
          <span className="text-6xl font-bold text-primary">۴۰۴</span>
        </div>
        
        <h1 className="text-3xl font-bold">صفحه یافت نشد</h1>
        
        <p className="text-muted-foreground">
          متأسفانه صفحه‌ای که به دنبال آن هستید وجود ندارد یا ممکن است حذف شده باشد.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link 
            href="/" 
            className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors bg-primary text-primary-foreground shadow hover:bg-primary/90 h-10 px-4 py-2"
          >
            صفحه اصلی
          </Link>
          <Link 
            href="/products" 
            className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2"
          >
            محصولات
          </Link>
        </div>
        
        <p className="text-sm text-muted-foreground">
          می‌توانید از <Link href="/products" className="text-primary hover:underline">صفحه محصولات</Link> بازدید کنید
        </p>
      </div>
    </div>
  )
}
