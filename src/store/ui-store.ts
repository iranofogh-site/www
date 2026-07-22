"use client"

import { create } from "zustand"
import type { CategoryId, Product } from "@/lib/types"

interface UIState {
  // Drawers
  cartOpen: boolean
  wishlistOpen: boolean
  compareOpen: boolean
  mobileNavOpen: boolean
  // Modals
  searchOpen: boolean
  otpLoginOpen: boolean
  chatOpen: boolean
  detailProduct: Product | null
  checkoutOpen: boolean
  orderTrackingOpen: boolean
  priceAlertsOpen: boolean
  // Active product filter category on page
  activeCategory: CategoryId | "all"
  // setters
  setCartOpen: (v: boolean) => void
  setWishlistOpen: (v: boolean) => void
  setCompareOpen: (v: boolean) => void
  setMobileNavOpen: (v: boolean) => void
  setSearchOpen: (v: boolean) => void
  setOtpLoginOpen: (v: boolean) => void
  setChatOpen: (v: boolean) => void
  setDetail: (p: Product | null) => void
  setCheckoutOpen: (v: boolean) => void
  setOrderTrackingOpen: (v: boolean) => void
  setPriceAlertsOpen: (v: boolean) => void
  setActiveCategory: (c: CategoryId | "all") => void
  closeAll: () => void
}

export const useUIStore = create<UIState>((set) => ({
  cartOpen: false,
  wishlistOpen: false,
  compareOpen: false,
  mobileNavOpen: false,
  searchOpen: false,
  otpLoginOpen: false,
  chatOpen: false,
  detailProduct: null,
  checkoutOpen: false,
  orderTrackingOpen: false,
  priceAlertsOpen: false,
  activeCategory: "all",
  setCartOpen: (v) => set({ cartOpen: v }),
  setWishlistOpen: (v) => set({ wishlistOpen: v }),
  setCompareOpen: (v) => set({ compareOpen: v }),
  setMobileNavOpen: (v) => set({ mobileNavOpen: v }),
  setSearchOpen: (v) => set({ searchOpen: v }),
  setOtpLoginOpen: (v) => set({ otpLoginOpen: v }),
  setChatOpen: (v) => set({ chatOpen: v }),
  setDetail: (p) => set({ detailProduct: p }),
  setCheckoutOpen: (v) => set({ checkoutOpen: v }),
  setOrderTrackingOpen: (v) => set({ orderTrackingOpen: v }),
  setPriceAlertsOpen: (v) => set({ priceAlertsOpen: v }),
  setActiveCategory: (c) => set({ activeCategory: c }),
  closeAll: () =>
    set({
      cartOpen: false,
      wishlistOpen: false,
      compareOpen: false,
      mobileNavOpen: false,
      searchOpen: false,
      otpLoginOpen: false,
      detailProduct: null,
      checkoutOpen: false,
      orderTrackingOpen: false,
      priceAlertsOpen: false,
    }),
}))
