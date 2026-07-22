"use client"

import * as React from "react"
import Image from "next/image"
import { AnimatePresence, motion } from "framer-motion"
import { Icon } from "@/components/icon"
import { FxBtnGradientSlide } from "@/components/fx/fx-btn-gradient-slide"
import { useUIStore } from "@/store/ui-store"
import { cn } from "@/lib/utils"
import type { CategoryId } from "@/lib/types"
import { HeroSearch } from "@/components/hero-search"

interface HeroSlide {
  title: string
  category: CategoryId
  image: string
  titleColor: string
}

const slides: HeroSlide[] = [
  {
    title: "ویدئو پروژکتور حرفه‌ای",
    category: "projector",
    image: "/images/hero-projector.png",
    titleColor: "text-amber-300",
  },
  {
    title: "امنیت و دوربین هوشمند",
    category: "security",
    image: "/images/hero-camera.png",
    titleColor: "text-emerald-300",
  },
  {
    title: "برق خورشیدی و انرژی سبز",
    category: "solar",
    image: "/images/hero-solar.png",
    titleColor: "text-yellow-300",
  },
  {
    title: "قطعات کامپیوتر",
    category: "pc",
    image: "/images/hero-pc.png",
    titleColor: "text-fuchsia-300",
  },
]

const slideColorClass: Record<string, string> = Object.fromEntries(
  slides.map((s) => [s.title, s.titleColor]),
)

function HeroSlideBg({
  slide,
  priority,
}: {
  slide: HeroSlide
  priority: boolean
}) {
  const [imgOk, setImgOk] = React.useState(true)

  return (
    <motion.div className="absolute inset-0">
      {imgOk && (
        <Image
          src={slide.image}
          alt={slide.title}
          fill
          priority={priority}
          className="object-cover"
          onError={() => setImgOk(false)}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 80vw"
        />
      )}
    </motion.div>
  )
}

export function HeroSlider() {
  const [current, setCurrent] = React.useState(0)
  const [paused, setPaused] = React.useState(false)
  const setActiveCategory = useUIStore((s) => s.setActiveCategory)

  React.useEffect(() => {
    if (paused) return
    const id = setInterval(() => {
     setCurrent((c) => (c + 1) % slides.length)
    }, 6000)
    return () => clearInterval(id)
  }, [paused])

  const handleShop = (category: CategoryId) => {
    setActiveCategory(category)
    document.getElementById("products")?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  const slide = slides[current]

  return (
    <section
     className="relative w-full origin-top"
     aria-roledescription="carousel"
     aria-label="اسلایدر اصلی ایران افق | Iran Ofogh"
     onMouseEnter={() => setPaused(true)}
     onMouseLeave={() => setPaused(false)}
    >
     <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8">
       <div className="relative mx-auto h-[20vh] min-h-[150px] w-full overflow-hidden rounded-3xl sm:h-[23vh] md:h-[25vh]">
         <AnimatePresence initial={false}>
           <motion.div
             key={current}
             className="absolute inset-0"
             initial={{ opacity: 0 }}
             animate={{ opacity: 1 }}
             exit={{ opacity: 0 }}
             transition={{ duration: 0.7, ease: "easeInOut" }}
           >
             <HeroSlideBg slide={slide} priority={current === 0} />
             <SliderContent title={slide.title} onShop={() => handleShop(slide.category)} />
           </motion.div>
         </AnimatePresence>
       </div>

       {/* Floating search bar — centered lower on slider bottom edge */}
       <div className="absolute left-1/2 top-full z-30 w-full max-w-xl -translate-x-1/2 px-4 sm:px-0" style={{ marginTop: "-24px" }}>
         <HeroSearch />
       </div>
     </div>
    </section>
  )
}

function SliderContent({ title, titleColor, onShop }: { title: string; titleColor?: string; onShop: () => void }) {
  return (
    <div className={cn("relative z-10 flex h-full items-center drop-shadow-md")}>
     <div className="ml-auto w-full max-w-2xl px-4 py-2 sm:px-5 sm:py-2 md:px-6 md:py-3">
     <motion.h1
         initial={{ y: 24, opacity: 0, scale: 0.96 }}
         animate={{ y: 0, opacity: 1, scale: 1 }}
         transition={{ delay: 0.3, duration: 0.6, ease: "easeOut" }}
         className={cn("text-balance leading-tight sm:text-3xl md:text-4xl font-black tracking-tight", titleColor)}
       >
         <span className="fx-text-neon"><span>{title}</span></span>
       </motion.h1>

       <motion.div
         initial={{ x: 30, opacity: 0 }}
         animate={{ x: 0, opacity: 1 }}
         transition={{ delay: 0.45, duration: 0.5 }}
         className="mt-3 flex flex-wrap gap-3"
       >
         <div style={{ marginTop: "5px" }}>
           <FxBtnGradientSlide onClick={onShop}>
             <span className="flex items-center gap-2">
               <Icon name="ShoppingBag" size={18} />
               مشاهده محصولات
             </span>
           </FxBtnGradientSlide>
         </div>
       </motion.div>
     </div>
    </div>
  )
}
