"use client"

import * as React from "react"
import Image from "next/image"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Icon } from "@/components/icon"
import { cn } from "@/lib/utils"

interface BlogImageGalleryProps {
  images: string[]
  title: string
}

export function BlogImageGallery({ images, title }: BlogImageGalleryProps) {
  const [selectedIndex, setSelectedIndex] = React.useState<number | null>(null)
  const [justShared, setJustShared] = React.useState<number | null>(null)

  if (!images || images.length === 0) return null

  const handleShare = async (img: string, i: number) => {
    const url = img.startsWith("http") ? img : `${window.location.origin}${img}`
    if (navigator.share) {
      await navigator.share({ title, url })
    } else {
      await navigator.clipboard.writeText(url)
      setJustShared(i)
      setTimeout(() => setJustShared(null), 2000)
    }
  }

  return (
    <div className="mb-12">
      <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
        <Icon name="Image" size={18} />
        <span>تصاویر مربوط به این مقاله ({images.length} تصویر)</span>
      </div>

      {/* Grid gallery */}
       <div className="grid grid-cols-3 gap-2 sm:grid-cols-3 lg:grid-cols-4">
         {images.map((img, i) => (
          <div key={i} className="relative group">
          <button
            onClick={() => setSelectedIndex(i)}
            className="relative overflow-hidden rounded-lg border bg-muted/50 transition-transform active:scale-[0.98] aspect-[4/3] w-full"
          >
            <Image
              src={img}
              alt={`${title} - تصویر ${i + 1}`}
              fill
              loading={i < 3 ? "eager" : "lazy"}
              className="object-cover"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              onError={(e) => {
                const t = e.currentTarget
                t.style.display = "none"
              }}
            />
          </button>
          {/* Share overlay */}
          <button
            onClick={(e) => { e.stopPropagation(); handleShare(img, i) }}
            className="absolute left-1/2 top-1/2 z-10 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white opacity-0 backdrop-blur-sm transition-all hover:bg-black/70 group-hover:opacity-100"
            aria-label="اشتراک‌گذاری"
          >
            {justShared === i ? (
              <Icon name="Check" size={20} />
            ) : (
              <Icon name="Share2" size={20} />
            )}
          </button>
          </div>
        ))}
      </div>

      {/* Lightbox dialog */}
      <Dialog open={selectedIndex !== null} onOpenChange={(open) => !open && setSelectedIndex(null)}>
        <DialogContent className="max-w-5xl bg-black/95 border-none p-2 sm:p-4">
          <DialogTitle className="sr-only">{title}</DialogTitle>
          {selectedIndex !== null && (
            <div className="relative flex items-center justify-center">
              <div className="relative aspect-video w-full">
                <Image
                  src={images[selectedIndex]}
                  alt={`${title} - تصویر ${selectedIndex + 1}`}
                  fill
                  className="object-contain"
                  sizes="(max-width: 768px) 100vw, 80vw"
                  priority
                  onError={(e) => {
                    const t = e.currentTarget
                    t.style.display = "none"
                  }}
                />
              </div>

              {/* Navigation buttons */}
              {images.length > 1 && (
                <>
                  <button
                    onClick={() =>
                      setSelectedIndex((prev) =>
                        prev === null ? null : (prev - 1 + images.length) % images.length
                      )
                    }
                    className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                  >
                    <Icon name="ChevronRight" size={24} />
                  </button>
                  <button
                    onClick={() =>
                      setSelectedIndex((prev) =>
                        prev === null ? null : (prev + 1) % images.length
                      )
                    }
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                  >
                    <Icon name="ChevronLeft" size={24} />
                  </button>
                </>
              )}

              {/* Close button */}
              <button
                onClick={() => setSelectedIndex(null)}
                className="absolute -top-2 -left-2 rounded-full bg-white/10 p-1.5 text-white backdrop-blur-sm transition-colors hover:bg-white/20 sm:-top-3 sm:-left-3"
              >
                <Icon name="X" size={20} />
              </button>

              {/* Counter */}
              <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-xs text-white/70">
                {selectedIndex + 1} / {images.length}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
