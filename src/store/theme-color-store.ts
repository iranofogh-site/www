"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"

export type ThemeColorKey =
  | "violet"
  | "teal"
  | "emerald"
  | "blue"
  | "rose"
  | "amber"
  | "cyan"
  | "fuchsia"

export interface ThemeColorConfig {
  key: ThemeColorKey
  label: string
  primary: string      // oklch(...)
  primaryFg: string    // oklch(...)
  accent: string       // oklch(...)
  accentFg: string     // oklch(...)
  swatch: string       // tailwind class for color dot
  chart3: string       // for variety in charts
}

export const THEME_COLORS: Record<ThemeColorKey, ThemeColorConfig> = {
  violet: {
    key: "violet",
    label: "بنفش",
    primary: "oklch(0.55 0.18 295)",
    primaryFg: "oklch(0.99 0.01 295)",
    accent: "oklch(0.75 0.18 330)",
    accentFg: "oklch(0.2 0.03 330)",
    swatch: "bg-violet-500",
    chart3: "oklch(0.6 0.18 30)",
  },
  teal: {
    key: "teal",
    label: "فیروزه‌ای",
    primary: "oklch(0.52 0.14 170)",
    primaryFg: "oklch(0.99 0.01 170)",
    accent: "oklch(0.68 0.16 80)",
    accentFg: "oklch(0.2 0.03 80)",
    swatch: "bg-teal-500",
    chart3: "oklch(0.6 0.18 30)",
  },
  emerald: {
    key: "emerald",
    label: "زمردی",
    primary: "oklch(0.55 0.13 160)",
    primaryFg: "oklch(0.99 0.01 160)",
    accent: "oklch(0.72 0.15 70)",
    accentFg: "oklch(0.2 0.03 70)",
    swatch: "bg-emerald-500",
    chart3: "oklch(0.6 0.18 30)",
  },
  blue: {
    key: "blue",
    label: "آبی",
    primary: "oklch(0.55 0.18 245)",
    primaryFg: "oklch(0.99 0.01 245)",
    accent: "oklch(0.68 0.16 250)",
    accentFg: "oklch(0.2 0.03 250)",
    swatch: "bg-blue-500",
    chart3: "oklch(0.6 0.18 30)",
  },
  rose: {
    key: "rose",
    label: "رزم‌رنگ",
    primary: "oklch(0.55 0.18 350)",
    primaryFg: "oklch(0.99 0.01 350)",
    accent: "oklch(0.72 0.18 15)",
    accentFg: "oklch(0.2 0.03 15)",
    swatch: "bg-rose-500",
    chart3: "oklch(0.6 0.18 30)",
  },
  amber: {
    key: "amber",
    label: "کهربایی",
    primary: "oklch(0.65 0.18 75)",
    primaryFg: "oklch(0.99 0.01 75)",
    accent: "oklch(0.72 0.18 45)",
    accentFg: "oklch(0.2 0.03 45)",
    swatch: "bg-amber-500",
    chart3: "oklch(0.6 0.18 30)",
  },
  cyan: {
    key: "cyan",
    label: "فیروزه",
    primary: "oklch(0.6 0.16 195)",
    primaryFg: "oklch(0.99 0.01 195)",
    accent: "oklch(0.68 0.16 185)",
    accentFg: "oklch(0.2 0.03 185)",
    swatch: "bg-cyan-500",
    chart3: "oklch(0.6 0.18 30)",
  },
  fuchsia: {
    key: "fuchsia",
    label: "سرخابی",
    primary: "oklch(0.6 0.22 320)",
    primaryFg: "oklch(0.99 0.01 320)",
    accent: "oklch(0.72 0.2 300)",
    accentFg: "oklch(0.2 0.03 300)",
    swatch: "bg-fuchsia-500",
    chart3: "oklch(0.6 0.18 30)",
  },
}

interface ThemeColorState {
  colorKey: ThemeColorKey
  setColorKey: (key: ThemeColorKey) => void
  config: ThemeColorConfig
}

export const useThemeColorStore = create<ThemeColorState>()(
  persist(
    (set, get) => ({
      colorKey: "violet",
      setColorKey: (key: ThemeColorKey) => {
        set({ colorKey: key })
        applyThemeColor(THEME_COLORS[key])
      },
      config: THEME_COLORS["violet"],
    }),
    {
      name: "io-theme-color",
    },
  ),
)

export function applyThemeColor(config: ThemeColorConfig) {
  if (typeof window === "undefined") return
  const root = document.documentElement
  root.style.setProperty("--primary", config.primary)
  root.style.setProperty("--primary-foreground", config.primaryFg)
  root.style.setProperty("--accent", config.accent)
  root.style.setProperty("--accent-foreground", config.accentFg)
  root.style.setProperty("--ring", config.primary)
  root.style.setProperty("--chart-3", config.chart3)
  // sidebar
  root.style.setProperty("--sidebar-primary", config.primary)
  root.style.setProperty("--sidebar-primary-foreground", config.primaryFg)
  root.style.setProperty("--sidebar-ring", config.primary)
}

export function initThemeColor() {
  const state = useThemeColorStore.getState()
  applyThemeColor(state.config)
}
