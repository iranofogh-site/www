"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { Icon } from "@/components/icon"

export type Tile = {
  id: string
  label: string
  sub?: string
  image: string
  bg: string
  ctas?: { label: string; href: string }[]
}

export const tiles_: Tile[] = [
  {
    id: "watch",
    label: "Watch Wearable Device",
    sub: "Which can vary depending on the brand and model electronic device.",
    image: "/images/shot/sol.png",
    bg: "bg-gradient-to-br from-[#1e3a8a] to-[#7c3aed]",
    ctas: [{ label: "Shop now", href: "/products" }],
  },
  {
    id: "discount",
    label: "Special Discount",
    sub: "UP TO 50% OFF",
    image: "/images/shot/full.png",
    bg: "bg-[#4c1d95]",
    ctas: [{ label: "Shop Now", href: "/products" }],
  },
  {
    id: "hotdeals",
    label: "Hot Deals",
    sub: "UP TO 30% OFF",
    image: "/images/shot/tor.png",
    bg: "bg-[#db2777]",
    ctas: [{ label: "Shop Now", href: "/products" }],
  },
  {
    id: "camera",
    label: "Hero Camera",
    image: "/images/shot/cam.png",
    bg: "bg-[#7c3aed]",
    ctas: [{ label: "SHOW NOW", href: "/products" }],
  },
  {
    id: "ipad",
    label: "Apple iPad",
    image: "/images/shot/aic.png",
    bg: "bg-[#0d9488]",
    ctas: [{ label: "SHOW NOW", href: "/products" }],
  },
  {
    id: "smartwatch",
    label: "Smart Watch",
    image: "/images/shot/pci.png",
    bg: "bg-[#374151]",
    ctas: [{ label: "SHOW NOW", href: "/products" }],
  },
]

function HeroGrid() {
  const topLeftTiles = tiles_.slice(1, 3)
  const topRightTile = tiles_[0]
  const bottomTiles = tiles_.slice(3, 6)

  return (
    <section className="mt-4 sm:mt-5">
      <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="grid gap-3 rounded-[22px] bg-[#f5f5f5] p-3 sm:p-4">
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:items-start">
            <div className="flex flex-col gap-3 lg:col-span-5">
              {topLeftTiles.map((tile) => (
                <HeroTile key={tile.id} tile={tile} className="aspect-[8/3]" />
              ))}
            </div>
            <div className="lg:col-span-7">
              <HeroTile tile={topRightTile} className="aspect-[15/8]" showCtas />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {bottomTiles.map((tile) => (
              <HeroTile key={tile.id} tile={tile} className="aspect-[2/1]" />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function HeroTile({
  tile,
  className,
  showCtas = false,
}: {
  tile: Tile
  className?: string
  showCtas?: boolean
}) {
  return (
    <Link
      href="/products"
      className={cn(
        "group relative isolate overflow-hidden rounded-[16px]",
        tile.bg,
        "shadow-[0_4px_20px_rgba(0,0,0,0.1)]",
        className
      )}
    >
      <div className="absolute inset-0">
        <Image
          src={tile.image}
          alt={tile.label}
          fill
          className="object-contain transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 80vw"
        />
      </div>
      <div className="relative z-10 flex h-full flex-col justify-end p-4 text-white sm:p-6">
        <h2 className="text-base font-bold sm:text-lg">{tile.label}</h2>
        {tile.sub && <p className="mt-1 text-xs text-white/90 sm:text-sm">{tile.sub}</p>}
        {showCtas && tile.ctas && (
          <div className="mt-3 flex flex-wrap gap-2">
            {tile.ctas.map((cta) => (
              <span
                key={cta.label}
                className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-transparent px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm"
              >
                {cta.label}
                <Icon name="ArrowLeft" size={14} />
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  )
}

export { HeroGrid }
export default HeroGrid