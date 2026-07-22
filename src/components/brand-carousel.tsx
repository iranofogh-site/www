"use client"

import * as React from "react"
import useEmblaCarousel from "embla-carousel-react"
import Image from "next/image"
import Link from "next/link"

interface Brand {
  name: string
  image: string
  href: string
}

const BRANDS: Brand[] = [
  {
    name: "ویدئو پروژکتور شیائومی",
    image: "/images/bran/xiaomi.png",
    href: "/category/projector",
  },
  {
    name: "ویدئو پروژکتور اپسون",
    image: "/images/bran/Epson-video-projector.png",
    href: "/category/projector",
  },
  {
    name: "ویدئو پروژکتور پاناسونیک",
    image: "/images/bran/Panasonic-video-projector.png",
    href: "/category/projector",
  },
  {
    name: "ویدئو پروژکتور بنکیو",
    image: "/images/bran/Benq-video-projector.png",
    href: "/category/projector",
  },
  {
    name: "ویدئو پروژکتور اپتما",
    image: "/images/bran/Optoma-video-projector.png",
    href: "/category/projector",
  },
  {
    name: "ویدئو پروژکتور ویوسونیک",
    image: "/images/bran/Viewsonic-video-projector.png",
    href: "/category/projector",
  },
  {
    name: "ویدئو پروژکتور سونی",
    image: "/images/bran/Sony-video-projector.png",
    href: "/category/projector",
  },
]

const AUTOPLAY_INTERVAL = 5000

export function BrandCarousel() {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: "start",
    direction: "rtl",
  })

  const pausedRef = React.useRef(false)

  React.useEffect(() => {
    if (!emblaApi) return
    const id = window.setInterval(() => {
      if (!pausedRef.current) emblaApi.scrollNext()
    }, AUTOPLAY_INTERVAL)
    return () => window.clearInterval(id)
  }, [emblaApi])

  return (
    <section className="w-full py-6">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Title — bordered style with side lines */}
        <div className="mb-6 flex items-center justify-center gap-3">
          <span className="hidden h-px flex-1 bg-border sm:block" />
          <h2 className="text-xl font-bold text-foreground sm:text-2xl">
            برند های ویدئو پروژکتور
          </h2>
          <span className="hidden h-px flex-1 bg-border sm:block" />
        </div>

        {/* Logo carousel — 2 cols on mobile, 4 on desktop, autoplay + loop */}
        <div
          className="overflow-hidden"
          ref={emblaRef}
          dir="rtl"
          onMouseEnter={() => (pausedRef.current = true)}
          onMouseLeave={() => (pausedRef.current = false)}
        >
          <div className="flex gap-3">
            {BRANDS.map((brand) => (
              <Link
                key={brand.name}
                href={brand.href}
                aria-label={brand.name}
                className="group relative flex min-w-0 shrink-0 grow-0 basis-1/2 flex-col items-center rounded-2xl border border-border bg-card p-5 text-center shadow-sm transition-transform duration-200 hover:-translate-y-1 hover:shadow-lg sm:basis-1/4"
              >
                <div className="relative flex h-12 w-full items-center justify-center">
                  <Image
                    src={brand.image}
                    alt={brand.name}
                    fill
                    loading="lazy"
                    sizes="155px"
                    className="object-contain opacity-90 transition-opacity duration-200 group-hover:opacity-100"
                  />
                </div>
                <span className="mt-3 text-sm font-medium text-muted-foreground">
                  {brand.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
