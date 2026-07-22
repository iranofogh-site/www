"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { SiteHeader } from "@/components/site-header"
import { MobileNav } from "@/components/mobile-nav"
import { MobileBottomNav } from "@/components/mobile-bottom-nav"
import { BackToTop } from "@/components/back-to-top"
import { SiteFooter } from "@/components/site-footer"
import { ChatWidget } from "@/components/chat-widget"

const HIDDEN_PATHS = ["/admin", "/blog"]

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const hide = HIDDEN_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))
  const isHome = pathname === "/"

  return (
    <>
      {!hide && <SiteHeader />}
      <div className="w-full">
        {!hide && <MobileBottomNav />}
        <main className={hide ? "w-full" : "w-full pt-24 pb-16 md:pb-0"}>
          {children}
        </main>
        {!hide && <MobileNav />}
        {!hide && (
          <div className="pb-[env(safe-area-inset-bottom)]">
            <SiteFooter />
          </div>
        )}
        {!hide && <BackToTop />}
        {!hide && <ChatWidget />}
      </div>
    </>
  )
}
