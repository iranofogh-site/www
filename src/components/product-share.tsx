"use client"

import * as React from "react"
import { Share2, Link, Send, MessageCircle } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

// Twitter/X icon as inline SVG since lucide may not have the updated X branding
function TwitterXIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

interface ProductShareProps {
  productName: string
  productId: string
  className?: string
}

function getShareUrl(productId: string): string {
  if (typeof window !== "undefined") {
    return `${window.location.origin}/#products`
  }
  return `/#products`
}

/** Compact icon button that opens a share popover */
export function ProductShareButton({
  productName,
  productId,
  className,
}: ProductShareProps) {
  const [open, setOpen] = React.useState(false)
  const shareUrl = getShareUrl(productId)

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      toast.success("لینک کپی شد")
      setOpen(false)
    } catch {
      toast.error("خطا در کپی لینک")
    }
  }

  const handleTelegram = () => {
    window.open(
      `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(productName)}`,
      "_blank",
    )
    setOpen(false)
  }

  const handleWhatsApp = () => {
    window.open(
      `https://wa.me/?text=${encodeURIComponent(`${productName}\n${shareUrl}`)}`,
      "_blank",
    )
    setOpen(false)
  }

  const handleTwitter = () => {
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(productName)}&url=${encodeURIComponent(shareUrl)}`,
      "_blank",
    )
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className={cn("size-9 text-muted-foreground hover:text-foreground", className)}
          aria-label="اشتراک‌گذاری"
        >
          <Share2 className="size-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        side="bottom"
        className="w-48 p-2 shadow-md"
        dir="rtl"
      >
        <p className="mb-2 px-2 text-xs font-bold text-muted-foreground">
          اشتراک‌گذاری
        </p>
        <div className="flex flex-col gap-0.5">
          <button
            type="button"
            onClick={handleCopyLink}
            className="flex items-center gap-2 rounded-md px-2 py-2 text-sm transition-colors hover:bg-muted"
          >
            <Link className="size-4 text-slate-500" />
            کپی لینک
          </button>
          <button
            type="button"
            onClick={handleTelegram}
            className="flex items-center gap-2 rounded-md px-2 py-2 text-sm transition-colors hover:bg-muted"
          >
            <Send className="size-4 text-sky-500" />
            تلگرام
          </button>
          <button
            type="button"
            onClick={handleWhatsApp}
            className="flex items-center gap-2 rounded-md px-2 py-2 text-sm transition-colors hover:bg-muted"
          >
            <MessageCircle className="size-4 text-violet-500" />
            واتساپ
          </button>
          <button
            type="button"
            onClick={handleTwitter}
            className="flex items-center gap-2 rounded-md px-2 py-2 text-sm transition-colors hover:bg-muted"
          >
            <TwitterXIcon className="size-4 text-slate-700" />
            توییتر
          </button>
        </div>
      </PopoverContent>
    </Popover>
  )
}

/** Full dropdown share menu — can be embedded anywhere */
export function ProductShareMenu({
  productName,
  productId,
  className,
}: ProductShareProps) {
  const [open, setOpen] = React.useState(false)
  const shareUrl = getShareUrl(productId)

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      toast.success("لینک کپی شد")
    } catch {
      toast.error("خطا در کپی لینک")
    }
  }

  const handleTelegram = () => {
    window.open(
      `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(productName)}`,
      "_blank",
    )
  }

  const handleWhatsApp = () => {
    window.open(
      `https://wa.me/?text=${encodeURIComponent(`${productName}\n${shareUrl}`)}`,
      "_blank",
    )
  }

  const handleTwitter = () => {
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(productName)}&url=${encodeURIComponent(shareUrl)}`,
      "_blank",
    )
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={cn("gap-2", className)}
        >
          <Share2 className="size-4" />
          اشتراک‌گذاری
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        side="bottom"
        className="w-48 p-2 shadow-md"
        dir="rtl"
      >
        <p className="mb-2 px-2 text-xs font-bold text-muted-foreground">
          اشتراک‌گذاری
        </p>
        <div className="flex flex-col gap-0.5">
          <button
            type="button"
            onClick={handleCopyLink}
            className="flex items-center gap-2 rounded-md px-2 py-2 text-sm transition-colors hover:bg-muted"
          >
            <Link className="size-4 text-slate-500" />
            کپی لینک
          </button>
          <button
            type="button"
            onClick={handleTelegram}
            className="flex items-center gap-2 rounded-md px-2 py-2 text-sm transition-colors hover:bg-muted"
          >
            <Send className="size-4 text-sky-500" />
            تلگرام
          </button>
          <button
            type="button"
            onClick={handleWhatsApp}
            className="flex items-center gap-2 rounded-md px-2 py-2 text-sm transition-colors hover:bg-muted"
          >
            <MessageCircle className="size-4 text-violet-500" />
            واتساپ
          </button>
          <button
            type="button"
            onClick={handleTwitter}
            className="flex items-center gap-2 rounded-md px-2 py-2 text-sm transition-colors hover:bg-muted"
          >
            <TwitterXIcon className="size-4 text-slate-700" />
            توییتر
          </button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
