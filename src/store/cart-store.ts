"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { Product } from "@/lib/types"
import { useUIStore } from "@/store/ui-store"

export interface CartItem {
  id: string
  productId: string
  name: string
  nameEn: string
  brand: string
  category: string
  subCategory: string
  price: number
  oldPrice?: number
  image?: string
  qty: number
}

interface CartState {
  items: CartItem[]
  isOpen: boolean
  addItem: (product: Product, qty?: number) => void
  removeItem: (productId: string) => void
  updateQty: (productId: string, qty: number) => void
  clear: () => void
  setOpen: (open: boolean) => void
  toggle: () => void
  totalItems: () => number
  totalPrice: () => number
  totalSavings: () => number
  /** Sync current cart to server (for logged-in users) */
  syncWithServer: () => Promise<void>
  /** Load cart from server and replace local state */
  loadFromServer: () => Promise<void>
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      addItem: (product, qty = 1) => {
        set((state) => {
          const existing = state.items.find((i) => i.productId === product.id)
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.productId === product.id ? { ...i, qty: i.qty + qty } : i,
              ),
              isOpen: true,
            }
          }
          return {
            items: [
              ...state.items,
              {
                id: `${product.id}-${Date.now()}`,
                productId: product.id,
                name: product.name,
                nameEn: product.nameEn,
                brand: product.brand,
                category: product.category,
                subCategory: product.subCategory,
                price: product.price,
                oldPrice: product.oldPrice,
                image: product.image,
                qty,
              },
            ],
            isOpen: true,
          }
        })
        // Bridge to the UI store so the cart drawer (which reads ui-store) opens
        useUIStore.getState().setCartOpen(true)
        // Sync to server in background (for logged-in users)
        setTimeout(() => get().syncWithServer(), 0)
      },
      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter((i) => i.productId !== productId),
        }))
        setTimeout(() => get().syncWithServer(), 0)
      },
      updateQty: (productId, qty) => {
        set((state) => ({
          items: state.items
            .map((i) => (i.productId === productId ? { ...i, qty: Math.max(1, qty) } : i))
            .filter((i) => i.qty > 0),
        }))
        setTimeout(() => get().syncWithServer(), 0)
      },
      clear: () => {
        set({ items: [] })
        setTimeout(() => get().syncWithServer(), 0)
      },
      setOpen: (open) => set({ isOpen: open }),
      toggle: () => set((state) => ({ isOpen: !state.isOpen })),
      totalItems: () => get().items.reduce((sum, i) => sum + i.qty, 0),
      totalPrice: () => get().items.reduce((sum, i) => sum + i.price * i.qty, 0),
      totalSavings: () =>
        get().items.reduce(
          (sum, i) => sum + (i.oldPrice ? (i.oldPrice - i.price) * i.qty : 0),
          0,
        ),

      // ── Supabase sync methods ──

      syncWithServer: async () => {
        try {
          const meRes = await fetch("/api/user/me", { cache: "no-store" })
          if (!meRes.ok) return
          const meData = await meRes.json()
          if (!meData.user?.id) return

          const items = get().items.map((i) => ({
            productId: i.productId,
            qty: i.qty,
          }))

          await fetch("/api/cart", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ items }),
          })
        } catch {
          // Silently fail — local cart persists via localStorage
        }
      },

      loadFromServer: async () => {
        try {
          const meRes = await fetch("/api/user/me", { cache: "no-store" })
          if (!meRes.ok) return
          const meData = await meRes.json()
          if (!meData.user?.id) return

          const res = await fetch("/api/cart", { cache: "no-store" })
          if (!res.ok) return
          const data = await res.json()
          if (data.items && Array.isArray(data.items) && data.items.length > 0) {
            set({ items: data.items })
          }
        } catch {
          // Silently fail — keep local cart
        }
      },
    }),
    { name: "iran-ofogh-cart" },
  ),
)

// Auto-load cart from server on first import (client-side)
if (typeof window !== "undefined") {
  // Small delay to let the auth cookie settle (login redirect etc.)
  setTimeout(() => {
    useCartStore.getState().loadFromServer()
  }, 200)
}
