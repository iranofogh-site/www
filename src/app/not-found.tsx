import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Icon } from "@/components/icon"

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="text-center space-y-6 max-w-md">
        <div className="relative">
          <Icon name="SearchX" size={80} className="mx-auto text-primary" />
          <span className="absolute -top-2 -right-2 text-4xl font-bold text-primary">۴۰۴</span>
        </div>
        
        <h1 className="text-3xl font-bold">صفحه یافت نشد</h1>
        
        <p className="text-muted-foreground">
          متأسفانه صفحه‌ای که به دنبال آن هستید وجود ندارد یا ممکن است حذف شده باشد.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button asChild>
            <Link href="/">
              <Icon name="Home" size={16} className="ml-2" />
              صفحه اصلی
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/products">
              <Icon name="Package" size={16} className="ml-2" />
              محصولات
            </Link>
          </Button>
        </div>
        
        <div className="text-sm text-muted-foreground">
          <p>آیا جستجو کنید؟</p>
          <p className="mt-1">
            می‌توانید از <Link href="/products" className="text-primary hover:underline">صفحه محصولات</Link> بازدید کنید
          </p>
        </div>
      </div>
    </div>
  )
}