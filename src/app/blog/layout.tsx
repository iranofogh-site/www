import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background" dir="rtl">
      <SiteHeader />
      <div className="h-14 md:h-[84px]" />
      <main className="flex-1 pb-10 pt-2">{children}</main>
      <SiteFooter />
    </div>
  )
}
