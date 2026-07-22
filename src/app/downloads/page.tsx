import { Metadata } from "next"
import { downloadFiles } from "@/data/downloads"
import { Button } from "@/components/ui/button"
import { Icon } from "@/components/icon"
import { cn, toPersianDigits } from "@/lib/utils"

export const metadata: Metadata = {
  title: "دانلود فایل‌های کاربردی | ایران افق | Iran Ofogh",
  description: "دانلود کاتالوگ‌ها، راهنماها و نرم‌افزارهای کاربردی در زمینه پروژکتور، دوربین مداربسته و برق خورشیدی",
}

export default function DownloadsPage() {
  return (
    <div className="relative min-h-screen bg-gradient-to-b from-background to-muted/30 py-12" dir="rtl">
      <section className="relative mx-auto mb-14 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            <span className="bg-gradient-to-r from-primary to-violet-600 bg-clip-text text-transparent">
              دانلود فایل‌های کاربردی
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            کاتالوگ‌ها، راهنماها و نرم‌افزارهای تخصصی برای دانلود
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {downloadFiles.map((file) => (
            <div
              key={file.id}
              className="flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-all hover:shadow-lg"
            >
              <div className={cn("h-2 w-full bg-gradient-to-r", file.color)} />
              <div className="flex flex-1 flex-col p-6">
                <div className="mb-4 flex items-center justify-between">
                  <span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
                    {file.fileType}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Icon name="HardDrive" size={14} />
                    {file.fileSize}
                  </span>
                </div>

                <div className="mb-3 flex items-center gap-3">
                  <div className={cn("rounded-lg bg-gradient-to-br p-2.5 text-white", file.color)}>
                    <Icon name={file.icon as any} size={22} />
                  </div>
                  <h3 className="text-lg font-bold leading-snug">{file.title}</h3>
                </div>

                <p className="mb-4 flex-1 text-sm text-muted-foreground leading-relaxed">
                  {file.description}
                </p>

                <div className="mt-auto flex items-center justify-between border-t pt-4">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Icon name="Download" size={14} />
                    {toPersianDigits(file.downloadCount)} دانلود
                  </div>
                  <span className="text-xs text-muted-foreground">{file.createdAt}</span>
                </div>

                <a
                  href={file.fileUrl}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  <Icon name="Download" size={16} />
                  دانلود فایل ({file.fileType})
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
