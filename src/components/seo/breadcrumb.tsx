"use client"

import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"

const pathMap: Record<string, string> = {
  "/": "صفحه اصلی",
  "/products": "محصولات",
  "/cart": "سبد خرید",
  "/admin": "پنل مدیریت",
  "/terms": "قوانین و مقررات",
  "/privacy": "حریم خصوصی",
  "/about": "درباره ما",
  "/contact": "تماس با ما",
  "/user": "ناحیه کاربری",
}

export function Breadcrumb() {
  const pathname = usePathname()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const id = setTimeout(() => setMounted(true), 0)
    return () => clearTimeout(id)
  }, [])

  if (!mounted) return null

  const segments = pathname.split("/").filter(Boolean)
  const crumbs = [
    { name: "صفحه اصلی", href: "/" },
    ...segments.map((seg, i) => {
      const href = "/" + segments.slice(0, i + 1).join("/")
      const name = pathMap[href] || decodeURIComponent(seg)
      return { name, href }
    }),
  ]

  if (crumbs.length <= 1) return null

  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: `https://iranofogh.site${c.href}`,
    })),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <nav aria-label="مسیر ناوبری" className="mx-auto w-full max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
        <ol className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm">
          {crumbs.map((c, i) => (
            <li key={c.href} className="flex items-center gap-1.5">
              {i > 0 && (
                <span className="text-muted-foreground/60" aria-hidden>
                  /
                </span>
              )}
              {i < crumbs.length - 1 ? (
                <a
                  href={c.href}
                  className="text-muted-foreground transition-colors hover:text-primary"
                >
                  {c.name}
                </a>
              ) : (
                <span className="font-medium text-foreground" aria-current="page">
                  {c.name}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  )
}
