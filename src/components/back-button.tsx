"use client"

import * as React from "react"
import { ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"

export function BackButton() {
  const router = useRouter()

  const handleBack = () => {
    router.push("/")
  }

  return (
    <button
      type="button"
      onClick={handleBack}
      aria-label="بازگشت به صفحه اصلی"
      title="بازگشت به صفحه اصلی"
      className="fixed top-20 right-4 z-40 grid size-10 place-items-center rounded-full bg-white/90 text-slate-700 shadow-lg ring-1 ring-slate-200 backdrop-blur-sm transition-all hover:bg-slate-50 hover:text-primary hover:shadow-xl"
    >
      <ArrowLeft className="size-5" />
    </button>
  )
}
