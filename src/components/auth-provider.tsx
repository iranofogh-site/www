"use client"

import * as React from "react"
import { useUserStore } from "@/store/user-store"

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const initialize = useUserStore((s) => s.initialize)

  React.useEffect(() => {
    initialize()
  }, [initialize])

  return <>{children}</>
}
