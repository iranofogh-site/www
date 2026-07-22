"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { Product } from "@/lib/types"

export interface CompareItem {
  productId: string
  name: string
  brand: string
  category: string
  subCategory: string
  price: number
  oldPrice?: number
  rating: number
  reviewCount: number
  stock: number
  specs: { label: string; value: string }[]
  features: string[]
}

interface CompareState {
  items: CompareItem[]
  isOpen: boolean
  maxItems: number
  toggleItem: (product: Product) => boolean
  removeItem: (productId: string) => void
  clear: () => void
  has: (productId: string) => boolean
  setOpen: (open: boolean) => void
  toggle: () => void
}

export const useCompareStore = create<CompareState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      maxItems: 4,
      toggleItem: (product) => {
        const state = get()
        const exists = state.items.some((i) => i.productId === product.id)
        if (exists) {
          set({ items: state.items.filter((i) => i.productId !== product.id) })
          return true
        }
        if (state.items.length >= state.maxItems) {
          return false
        }
set({
                               items: [
                                 ...state.items,
                                 {
                                   productId: product.id,
                                   name: product.name,
                                   brand: product.brand,
                                   category: product.category,
                                   subCategory: product.subCategory,
                                   price: product.price,
                                   oldPrice: product.oldPrice,
                                   rating: product.rating,
                                   reviewCount: product.reviewCount,
                                   stock: product.stock,
                                   specs: product.specs,
                                   features: product.features,
                                 },
                               ],
        })
        return true
      },
      removeItem: (productId) =>
        set((state) => ({ items: state.items.filter((i) => i.productId !== productId) })),
      clear: () => set({ items: [] }),
      has: (productId) => get().items.some((i) => i.productId === productId),
      setOpen: (open) => set({ isOpen: open }),
      toggle: () => set((state) => ({ isOpen: !state.isOpen })),
    }),
    { name: "iran-ofogh-compare" },
  ),
)
