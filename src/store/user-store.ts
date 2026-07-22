"use client"

import { create } from "zustand"
import { createClient } from "@/lib/supabase/client"
import type { User } from "@supabase/supabase-js"

export interface UserProfile {
  id: string
  phone: string
  name: string
  family: string
  email: string
  avatar?: string
  hasPassword?: boolean
  rank?: number
  points?: number
  referralCode?: string
  addresses: Address[]
  notificationPrefs: NotificationPrefs
  savedSearches: SavedSearch[]
  cardNumber?: string
  createdAt: string
  updatedAt: string
}

export const DEFAULT_AVATARS = [
  "/images/upt/avatar-1.jpg",
  "/images/upt/avatar-2.jpg",
  "/images/upt/avatar-3.jpg",
  "/images/upt/avatar-4.jpg",
  "/images/upt/avatar-5.jpg",
  "/images/upt/avatar-6.jpg",
  "/images/upt/avatar-7.jpg",
  "/images/upt/avatar-8.jpg",
]

export function getDefaultAvatar(seed?: string): string {
  if (seed) {
    let h = 0
    for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0
    return DEFAULT_AVATARS[h % DEFAULT_AVATARS.length]
  }
  return DEFAULT_AVATARS[Math.floor(Math.random() * DEFAULT_AVATARS.length)]
}

export interface Address {
  id: string
  label: string
  city: string
  address: string
  postalCode: string
  isDefault: boolean
}

export interface NotificationPrefs {
  orderUpdates: boolean
  priceDrops: boolean
  newArrivals: boolean
  newsletter: boolean
  sms: boolean
  email: boolean
}

export interface SavedSearch {
  id: string
  query: string
  category?: string
  createdAt: number
}

interface UserState {
  user: UserProfile | null
  supabaseUser: User | null
  isAuthenticated: boolean
  loading: boolean

  initialize: () => Promise<void>
  sendOtp: (identifier: string, type?: "phone" | "email") => Promise<{ success: boolean; message?: string }>
  verifyOtp: (identifier: string, code: string, type?: "phone" | "email") => Promise<boolean>
  loginWithPassword: (identifier: string, password: string) => Promise<{ success: boolean; message?: string }>
  setPassword: (phone: string, code: string, password: string) => Promise<{ success: boolean; message?: string }>
  logout: () => Promise<void>
  updateProfile: (data: Partial<UserProfile>) => void
  addAddress: (address: Omit<Address, "id">) => void
  removeAddress: (id: string) => void
  setDefaultAddress: (id: string) => void
  updateNotifications: (prefs: Partial<NotificationPrefs>) => void
  addSavedSearch: (query: string, category?: string) => void
  removeSavedSearch: (id: string) => void
}

const defaultPrefs: NotificationPrefs = {
  orderUpdates: true,
  priceDrops: true,
  newArrivals: false,
  newsletter: false,
  sms: true,
  email: false,
}

function mapSupabaseUser(su: User): UserProfile {
  const meta = su.user_metadata || {}
  return {
    id: su.id,
    phone: su.phone || meta.phone || "",
    name: meta.name || "",
    family: meta.family || "",
    email: su.email || meta.email || "",
    avatar: meta.avatar || getDefaultAvatar(su.id),
    hasPassword: !!meta.hasPassword,
    rank: meta.rank || 1,
    points: meta.points || 0,
    referralCode: meta.referralCode || "",
    addresses: meta.addresses || [],
    notificationPrefs: { ...defaultPrefs, ...meta.notificationPrefs },
    savedSearches: meta.savedSearches || [],
    cardNumber: meta.cardNumber || "",
    createdAt: su.created_at || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

function mapLocalUser(u: { id: string; name?: string; email?: string; phone?: string; hasPassword?: boolean; points?: number; referralCode?: string }): UserProfile {
  return {
    id: u.id,
    phone: u.phone || "",
    name: u.name || "",
    family: "",
    email: u.email || "",
    avatar: getDefaultAvatar(u.id),
    hasPassword: !!u.hasPassword,
    rank: 1,
    points: u.points || 0,
    referralCode: u.referralCode || "",
    addresses: [],
    notificationPrefs: { ...defaultPrefs },
    savedSearches: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

export const useUserStore = create<UserState>()((set, get) => ({
  user: null,
  supabaseUser: null,
  isAuthenticated: false,
  loading: true,

  initialize: async () => {
    // Restore a locally-authenticated (password) session from the JWT cookie.
    try {
      const res = await fetch("/api/user/me", { cache: "no-store" })
      const data = await res.json()
      if (data?.user) {
        set({
          user: mapLocalUser(data.user),
          isAuthenticated: true,
          loading: false,
        })
        return
      }
    } catch {
      // fall through to supabase check
    }

    const supabase = createClient()
    if (!supabase) {
      set({ loading: false })
      return
    }
    try {
      const { data } = await supabase.auth.getUser()
      if (data?.user) {
        set({
          supabaseUser: data.user,
          user: mapSupabaseUser(data.user),
          isAuthenticated: true,
          loading: false,
        })
      } else {
        set({ loading: false })
      }

      supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          set({
            supabaseUser: session.user,
            user: mapSupabaseUser(session.user),
            isAuthenticated: true,
          })
        } else {
          set({ supabaseUser: null, user: null, isAuthenticated: false })
        }
      })
    } catch {
      set({ loading: false })
    }
  },

  sendOtp: async (identifier, type = "phone") => {
    if (type === "email") {
      const supabase = createClient()
      if (!supabase) return { success: false, message: "سرویس احراز هویت در دسترس نیست" }
      try {
        const { error } = await supabase.auth.signInWithOtp({ email: identifier })
        if (error) return { success: false, message: error.message }
        return { success: true, message: "کد تایید ارسال شد" }
      } catch {
        return { success: false, message: "خطا در ارتباط با سرور احراز هویت" }
      }
    }

    // Phone OTP is delivered via Bale messenger.
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.success) {
        return { success: false, message: data.message || "خطا در ارسال کد تایید" }
      }
      return { success: true, message: data.message || "کد تایید ارسال شد" }
    } catch {
      return { success: false, message: "خطا در ارتباط با سرور" }
    }
  },

  verifyOtp: async (identifier, code, type = "phone") => {
    if (type === "email") {
      const supabase = createClient()
      if (!supabase) return false
      try {
        const { data, error } = await supabase.auth.verifyOtp({
          email: identifier,
          token: code,
          type: "email" as const,
        })
        if (error || !data.user) return false
        set({
          supabaseUser: data.user,
          user: mapSupabaseUser(data.user),
          isAuthenticated: true,
        })
        return true
      } catch {
        return false
      }
    }

    // Phone OTP verification via Bale.
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, code }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.success) return false
      set({
        user: mapLocalUser(data.user),
        isAuthenticated: true,
      })
      return true
    } catch {
      return false
    }
  },

  loginWithPassword: async (identifier, password) => {
    try {
      const res = await fetch("/api/user/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        return { success: false, message: data.error || "خطا در ورود" }
      }
      set({
        user: mapLocalUser(data.user),
        isAuthenticated: true,
      })
      return { success: true }
    } catch {
      return { success: false, message: "خطا در ارتباط با سرور" }
    }
  },

  setPassword: async (phone, code, password) => {
    try {
      const res = await fetch("/api/user/set-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code, password }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        return { success: false, message: data.error || "خطا در تنظیم رمز" }
      }
      return { success: true, message: data.message || "رمز تنظیم شد" }
    } catch {
      return { success: false, message: "خطا در ارتباط با سرور" }
    }
  },

  logout: async () => {
    try {
      await fetch("/api/user/logout", { method: "POST" })
    } catch {
      // ignore network errors on logout
    } finally {
      set({ supabaseUser: null, user: null, isAuthenticated: false })
    }
  },

  updateProfile: (data) => {
    const current = get().user
    if (!current) return
    // Optimistic local update first
    set({
      user: { ...current, ...data, updatedAt: new Date().toISOString() },
    })
    // Persist to server
    fetch("/api/user/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
      .then((r) => r.json())
      .then((res) => {
        if (res?.success && res?.user) {
          set({ user: { ...get().user, ...res.user } })
        }
      })
      .catch(() => {
        /* keep optimistic state on failure */
      })
  },

  addAddress: (address) => {
    const current = get().user
    if (!current) return
    const newAddr: Address = { ...address, id: `addr-${Date.now()}` }
    if (newAddr.isDefault) {
      current.addresses = current.addresses.map((a) => ({ ...a, isDefault: false }))
    }
    set({
      user: {
        ...current,
        addresses: [...current.addresses, newAddr],
        updatedAt: new Date().toISOString(),
      },
    })
  },

  removeAddress: (id) => {
    const current = get().user
    if (!current) return
    set({
      user: {
        ...current,
        addresses: current.addresses.filter((a) => a.id !== id),
        updatedAt: new Date().toISOString(),
      },
    })
  },

  setDefaultAddress: (id) => {
    const current = get().user
    if (!current) return
    set({
      user: {
        ...current,
        addresses: current.addresses.map((a) => ({ ...a, isDefault: a.id === id })),
        updatedAt: new Date().toISOString(),
      },
    })
  },

  updateNotifications: (prefs) => {
    const current = get().user
    if (!current) return
    set({
      user: {
        ...current,
        notificationPrefs: { ...current.notificationPrefs, ...prefs },
        updatedAt: new Date().toISOString(),
      },
    })
  },

  addSavedSearch: (query, category) => {
    const current = get().user
    if (!current) return
    const item: SavedSearch = { id: `ss-${Date.now()}`, query, category, createdAt: Date.now() }
    set({
      user: {
        ...current,
        savedSearches: [...current.savedSearches, item].slice(0, 10),
        updatedAt: new Date().toISOString(),
      },
    })
  },

  removeSavedSearch: (id) => {
    const current = get().user
    if (!current) return
    set({
      user: {
        ...current,
        savedSearches: current.savedSearches.filter((s) => s.id !== id),
        updatedAt: new Date().toISOString(),
      },
    })
  },
}))
