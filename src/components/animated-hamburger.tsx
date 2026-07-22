"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

interface AnimatedHamburgerProps {
  open?: boolean
  className?: string
  onClick?: () => void
}

export function AnimatedHamburger({ open = false, className, onClick }: AnimatedHamburgerProps) {
  const lineVariants = {
    closed: (custom: number) => ({
      rotate: 0,
      y: 0,
      opacity: 1,
      scaleX: 1,
      transition: {
        duration: 0.25,
        delay: custom * 0.06,
      },
    }),
    open: (custom: number) => ({
      rotate: custom === 1 ? 45 : custom === 3 ? -45 : 0,
      y: custom === 1 ? 6 : custom === 3 ? -6 : 0,
      opacity: custom === 2 ? 0 : 1,
      scaleX: custom === 2 ? 0 : 1,
      transition: {
        duration: 0.25,
        delay: custom * 0.06,
      },
    }),
  }

  return (
    <button
      type="button"
      title={open ? "بستن منو" : "باز کردن منو"}
      aria-label={open ? "بستن منو" : "باز کردن منو"}
      aria-expanded={open}
      onClick={onClick}
      className={cn(
        "relative inline-flex size-10 items-center justify-center rounded-full text-slate-600 transition-all hover:bg-slate-100 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
        className,
      )}
    >
      <motion.span
        className="absolute flex h-5 w-5 flex-col items-center justify-center gap-[5px]"
        initial={false}
        animate={open ? "open" : "closed"}
      >
        <motion.span
          className="block h-[2px] w-5 origin-center rounded-full bg-current"
          custom={1}
          variants={lineVariants}
        />
        <motion.span
          className="block h-[2px] w-5 origin-center rounded-full bg-current"
          custom={2}
          variants={lineVariants}
        />
        <motion.span
          className="block h-[2px] w-5 origin-center rounded-full bg-current"
          custom={3}
          variants={lineVariants}
        />
      </motion.span>
    </button>
  )
}
