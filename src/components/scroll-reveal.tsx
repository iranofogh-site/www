"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

const supportedTags = [
  "div",
  "section",
  "article",
  "aside",
  "li",
  "span",
  "header",
  "footer",
  "ul",
  "main",
] as const

type SupportedTag = (typeof supportedTags)[number]

interface ScrollRevealProps {
  children: React.ReactNode
  className?: string
  /** Optional delay (seconds) before the reveal animation starts. */
  delay?: number
  /** HTML tag to render as a motion component. */
  as?: SupportedTag
}

/**
 * Reusable wrapper that fades + slides its children into view when scrolled to.
 * Uses framer-motion `whileInView` with `once: true` so the animation plays a
 * single time per page load. Drop anywhere a subtle entrance animation is wanted.
 */
export function ScrollReveal({
  children,
  className,
  delay = 0,
  as = "div",
}: ScrollRevealProps) {
  const MotionComp = motion[as]

  return (
    <MotionComp
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, ease: "easeOut", delay }}
      className={cn(className)}
    >
      {children}
    </MotionComp>
  )
}
