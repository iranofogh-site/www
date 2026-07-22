"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { Icon } from "@/components/icon"

interface EnamadBadgeProps {
  className?: string
}

export function EnamadBadge({ className }: EnamadBadgeProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 transition-all hover:bg-primary/10",
        className
      )}
    >
      <Icon name="ShieldCheck" size={20} className="text-primary" />
      <div className="text-sm">
        <span className="font-medium text-foreground">نماد اعتماد الکترونیکی</span>
        <span className="block text-xs text-muted-foreground">ایران افق | Iran Ofogh</span>
      </div>
    </motion.div>
  )
}

// Placeholder for actual Enamad script - to be replaced with real code after registration
export function EnamadScript() {
  const enamadId = process.env.NEXT_PUBLIC_ENAMAD_ID
  
  if (!enamadId) {
    return null
  }

  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: `
            (function() {
              var s = document.createElement('script');
              s.src = 'https://cdn.enamad.ir/trust-badge/script/${enamadId}.js';
              s.async = true;
              document.body.appendChild(s);
            })();
          `,
        }}
      />
    </>
  )
}