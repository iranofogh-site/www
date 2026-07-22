"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { Product } from "@/lib/types"

export interface WishlistItem {
  productId: string
  name: string
  brand: string
  category: string
  subCategory: string
  price: number
  oldPrice?: number
  addedAt: number
}

interface WishlistState {
  items: WishlistItem[]
  isOpen: boolean
  toggleItem: (product: Product) => void
  removeItem: (productId: string) => void
  clear: () => void
  has: (productId: string) => boolean
  setOpen: (open: boolean) => void
  toggle: () => void
  /** Sync current wishlist to server (for logged-in users) */
  syncWithServer: () => Promise<void>
  /** Load wishlist from server and replace local state */
  loadFromServer: () => Promise<void>
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      toggleItem: (product) =>
        set((state) => {
          const exists = state.items.some((i) => i.productId === product.id)
          if (exists) {
            return { items: state.items.filter((i) => i.productId !== product.id) }
          }
          return {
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
                image: product.image,
                addedAt: Date.now(),
              },
            ],
          }
        }),
      removeItem: (productId) =>
        set((state) => ({ items: state.items.filter((i) => i.productId !== productId) })),
      clear: () => set({ items: [] }),
      has: (productId) => get().items.some((i) => i.productId === productId),
      setOpen: (open) => set({ isOpen: open }),
      toggle: () => set((state) => ({ isOpen: !state.isOpen })),

      // ── Supabase sync methods ──

      syncWithServer: async () => {
        try {
          const meRes = await fetch("/api/user/me", { cache: "no-store" })
          if (!meRes.ok) return
          const meData = await meRes.json()
          if (!meData.user?.id) return

          const items = get().items
          const productIds = items.map((i) => i.productId)

          const listRes = await fetch("/api/wishlist", { cache: "no-store" })
          if (!listRes.ok) return
          const listData = await listRes.json()
          const serverIds: string[] = (listData.items || []).map(
            (i: { productId: string }) => i.productId,
          )

          const toAdd = productIds.filter((pid) => !serverIds.includes(pid))
          const toRemove = serverIds.filter((pid) => !productIds.includes(pid))

          for (const pid of toAdd) {
            // eslint-disable-next-line @typescript-eslint/no-empty-function
            await fetch("/api/wishlist", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId: pid }) }).catch(() => {})
          }

          for (const pid of toRemove) {
            // eslint-disable-next-line @typescript-eslint/no-empty-function
            await fetch(`/api/wishlist/${pid}`, { method: "DELETE" }).catch(() => {})
          }
        } catch {
          // Silently fail — local wishlist persists via localStorage
        }
      },

      loadFromServer: async () => {
        try {
          const meRes = await fetch("/api/user/me", { cache: "no-store" })
          if (!meRes.ok) return
          const meData = await meRes.json()
          if (!meData.user?.id) return

          const res = await fetch("/api/wishlist", { cache: "no-store" })
          if (!res.ok) return
          const data = await res.json()
          if (data.items && Array.isArray(data.items) && data.items.length > 0) {
            set({ items: data.items })
          }
        } catch {
          // Silently fail — keep local wishlist
        }
      },
    }),
    { name: "iran-ofogh-wishlist" },
  ),
)

// Auto-load wishlist from server on first import (client-side)
if (typeof window !== "undefined") {
  setTimeout(() => {
    useWishlistStore.getState().loadFromServer()
  }, 200)
}
