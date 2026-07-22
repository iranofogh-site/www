"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"

export interface RecentlyViewedItem {
  productId: string
  name: string
  brand: string
  category: string
  subCategory: string
  price: number
  oldPrice?: number
  viewedAt: number
}

interface RecentlyViewedState {
  items: RecentlyViewedItem[]
  add: (item: Omit<RecentlyViewedItem, "viewedAt">) => void
  clear: () => void
}

export const useRecentlyViewedStore = create<RecentlyViewedState>()(
  persist(
    (set) => ({
      items: [],
      add: (item) =>
        set((state) => {
          const filtered = state.items.filter((i) => i.productId !== item.productId)
          return {
            items: [{ ...item, viewedAt: Date.now() }, ...filtered].slice(0, 8),
          }
        }),
      clear: () => set({ items: [] }),
    }),
    { name: "iran-ofogh-recently-viewed" },
  ),
)
