"use client"

import * as React from "react"
import Image from "next/image"
import { X, Play, ZoomIn, ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Product } from "@/lib/types"

interface ProductGalleryProps {
  product: Product
  className?: string
}

export function ProductGallery({ product, className }: ProductGalleryProps) {
  const images = React.useMemo(() => {
    const base = product.images?.length ? product.images : []
    if (base.length === 0 && product.image) return [product.image]
    return base
  }, [product.images, product.image])

  const [activeIndex, setActiveIndex] = React.useState(0)
  const [lightboxOpen, setLightboxOpen] = React.useState(false)
  const [lightboxIndex, setLightboxIndex] = React.useState(0)
  const [zoom, setZoom] = React.useState<{ x: number; y: number } | null>(null)

  const activeImage = images[activeIndex] || ""

  const goTo = (index: number) => setActiveIndex((prev) => (index + images.length) % images.length)
  const next = () => goTo(activeIndex + 1)
  const prev = () => goTo(activeIndex - 1)

  const openLightbox = (index: number) => {
    setLightboxIndex(index)
    setLightboxOpen(true)
  }

  return (
    <div className={cn("flex flex-col gap-3", className)} dir="rtl">
      <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <span className="rounded-md bg-primary/10 px-2 py-1 text-primary">تصاویر</span>
        {product.video && <span className="rounded-md bg-muted px-2 py-1">ویدئو</span>}
        <span className="mr-auto">{toPersianDigits(images.length)} تصویر</span>
      </div>

      <div className="relative overflow-hidden rounded-2xl border bg-muted/30">
        <div
          className="relative aspect-[4/3] md:aspect-square"
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect()
            setZoom({ x: ((e.clientX - rect.left) / rect.width) * 100, y: ((e.clientY - rect.top) / rect.height) * 100 })
          }}
          onMouseLeave={() => setZoom(null)}
        >
          <Image
            src={activeImage}
            alt={`${product.name} - تصویر ${toPersianDigits(activeIndex + 1)}`}
            fill
            priority
            decoding="sync"
            className={cn(
              "object-contain transition-transform duration-200",
              zoom ? "scale-110" : "scale-100",
            )}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 60vw"
            style={
              zoom
                ? { transformOrigin: `${zoom.x}% ${zoom.y}%` }
                : undefined
            }
          />

          {zoom && (
            <div
              className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-black/5"
              style={{
                backgroundImage: `radial-gradient(circle at ${zoom.x}% ${zoom.y}%, rgba(255,255,255,0.18), rgba(0,0,0,0) 40%)`,
              }}
            />
          )}
        </div>

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              className="absolute right-2 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/30 p-1.5 text-white backdrop-blur-sm ring-1 ring-white/20"
              aria-label="تصویر قبلی"
            >
              <ChevronRight size={18} />
            </button>
            <button
              type="button"
              onClick={next}
              className="absolute left-2 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/30 p-1.5 text-white backdrop-blur-sm ring-1 ring-white/20"
              aria-label="تصویر بعدی"
            >
              <ChevronLeft size={18} />
            </button>
          </>
        )}

        <div className="absolute bottom-2 left-1/2 z-20 flex -translate-x-1/2 gap-1.5">
          {images.slice(0, 9).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => goTo(idx)}
              aria-label={`تصویر ${idx + 1}`}
              className={cn(
                "h-1.5 rounded-full transition-all",
                idx === activeIndex ? "w-4 bg-white" : "w-1.5 bg-white/50 hover:bg-white/80",
              )}
            />
          ))}
        </div>
      </div>

      {images.length > 1 && (
        <div className="relative">
          <div className="flex gap-2 overflow-x-auto rounded-xl border bg-muted/20 p-1.5 scrollbar-hide">
            {images.map((src, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => goTo(idx)}
                className={cn(
                  "relative h-14 w-20 shrink-0 overflow-hidden rounded-lg ring-1 transition-all",
                  idx === activeIndex ? "ring-primary" : "ring-transparent hover:ring-primary/50",
                )}
                aria-label={`تصویر ${idx + 1}`}
              >
                <Thumb src={src} />
              </button>
            ))}
          </div>
        </div>
      )}

      {lightboxOpen && (
        <Lightbox
          images={images}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxOpen(false)}
          onNext={() => setLightboxIndex((prev) => (prev + 1) % images.length)}
          onPrev={() => setLightboxIndex((prev) => (prev - 1 + images.length) % images.length)}
        />
      )}
    </div>
  )
}

function Thumb({ src }: { src: string }) {
  const [ok, setOk] = React.useState(true)
  const [loaded, setLoaded] = React.useState(false)

  if (!ok) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-muted text-[10px] text-muted-foreground">
        بدون تصویر
      </div>
    )
  }

  return (
    <div className="relative h-full w-full">
      {!loaded && <div className="absolute inset-0 animate-pulse bg-slate-200" />}
      <Image
        src={src}
        alt="تصویر کوچک"
        fill
        loading="lazy"
        decoding="async"
        className={cn("object-cover transition-opacity duration-300", loaded ? "opacity-100" : "opacity-0")}
        onError={() => setOk(false)}
        onLoad={() => setLoaded(true)}
      />
    </div>
  )
}

function Lightbox({
  images,
  currentIndex,
  onClose,
  onNext,
  onPrev,
}: {
  images: string[]
  currentIndex: number
  onClose: () => void
  onNext: () => void
  onPrev: () => void
}) {
  const src = images[currentIndex] || ""

  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
      if (e.key === "ArrowLeft") onNext()
      if (e.key === "ArrowRight") onPrev()
    }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [onClose, onNext, onPrev])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm">
      <button
        type="button"
        onClick={onClose}
        className="absolute left-3 top-3 rounded-full bg-white/10 p-2 text-white ring-1 ring-white/20"
        aria-label="بستن"
      >
        <X size={18} />
      </button>

      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={onPrev}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white ring-1 ring-white/20"
            aria-label="قبلی"
          >
            <ChevronRight size={20} />
          </button>
          <button
            type="button"
            onClick={onNext}
            className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white ring-1 ring-white/20"
            aria-label="بعدی"
          >
            <ChevronLeft size={20} />
          </button>
        </>
      )}

      <div className="relative h-[70vh] w-[90vw]">
        <Image src={src} alt={`تصویر ${toPersianDigits(currentIndex + 1)}`} fill priority className="object-contain" />
      </div>

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs text-white/80">
        {toPersianDigits(currentIndex + 1)} / {toPersianDigits(images.length)}
      </div>
    </div>
  )
}

function toPersianDigits(value: number | string): string {
  return String(value).replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)])
}
