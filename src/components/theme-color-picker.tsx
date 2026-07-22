"use client"

import * as React from "react"
import { THEME_COLORS, type ThemeColorKey } from "@/store/theme-color-store"
import { useThemeColorStore } from "@/store/theme-color-store"
import { cn } from "@/lib/utils"

export function ThemeColorPicker() {
  const { colorKey, setColorKey } = useThemeColorStore()
  const [open, setOpen] = React.useState(false)

  return (
    <div className="relative">
      <button
        type="button"
        aria-label="تغییر رنگ تم"
        title="رنگ تم سایت"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex size-10 items-center justify-center rounded-full transition-all hover:bg-slate-100 dark:hover:bg-slate-800"
      >
        <span
          className="block size-7 rounded-full border-2 border-white shadow-md ring-1 ring-black/10"
          style={{
            backgroundColor:
              colorKey === "violet" ? "#8b5cf6"
              : colorKey === "teal" ? "#14b8a6"
              : colorKey === "emerald" ? "#10b981"
              : colorKey === "blue" ? "#3b82f6"
              : colorKey === "rose" ? "#f43f5e"
              : colorKey === "amber" ? "#f59e0b"
              : colorKey === "cyan" ? "#06b6d4"
              : "#d946ef",
          }}
        />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-full z-50 mt-2 w-64 rounded-2xl border border-border bg-card p-3 shadow-xl">
            <div className="grid grid-cols-4 gap-2">
              {(Object.keys(THEME_COLORS) as ThemeColorKey[]).map((key) => {
                const cfg = THEME_COLORS[key]
                const active = colorKey === key
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setColorKey(key)}
                    className={cn(
                      "flex flex-col items-center gap-1.5 rounded-xl p-2 transition-all",
                      active ? "bg-muted ring-1 ring-primary/40" : "hover:bg-muted/60",
                    )}
                    title={cfg.label}
                  >
                    <span
                      className="block size-9 rounded-full ring-2 ring-white shadow-md transition-transform"
                      style={{
                        backgroundColor:
                          key === "violet" ? "#8b5cf6"
                          : key === "teal" ? "#14b8a6"
                          : key === "emerald" ? "#10b981"
                          : key === "blue" ? "#3b82f6"
                          : key === "rose" ? "#f43f5e"
                          : key === "amber" ? "#f59e0b"
                          : key === "cyan" ? "#06b6d4"
                          : "#d946ef",
                      }}
                    />
                    <span className="text-[10px] font-medium text-foreground/80">{cfg.label}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
