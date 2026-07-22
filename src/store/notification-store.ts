"use client"

import { create } from "zustand"

export interface NotificationItem {
  id: string
  title: string
  message: string
  type: "success" | "info" | "warning" | "offer"
  read: boolean
  createdAt: number
  icon?: string
}

interface NotificationState {
  items: NotificationItem[]
  isOpen: boolean
  unreadCount: number
  add: (n: Omit<NotificationItem, "id" | "read" | "createdAt">) => void
  markRead: (id: string) => void
  markAllRead: () => void
  remove: (id: string) => void
  clear: () => void
  setOpen: (open: boolean) => void
  toggle: () => void
}

let counter = 0
const genId = () => `n-${Date.now()}-${counter++}`

const initialNotifications: NotificationItem[] = [
  {
    id: "n-welcome",
    title: "به ایران افق خوش آمدید",
    message: "جشنواره فروش پاییزه آغاز شد — تا ۳۰٪ تخفیف ویژه منتظر شماست.",
    type: "offer",
    read: false,
    createdAt: Date.now() - 1000 * 60 * 30,
    icon: "Gift",
  },
  {
    id: "n-shipping",
    title: "ارسال رایگان",
    message: "برای سفارش‌های بالای ۵ میلیون تومان، ارسال در سراسر کشور رایگان است.",
    type: "info",
    read: false,
    createdAt: Date.now() - 1000 * 60 * 60 * 2,
    icon: "Truck",
  },
  {
    id: "n-support",
    title: "پشتیبانی تخصصی",
    message: "کارشناسان ما آماده مشاوره رایگان هستند — همین حالا از چت آنلاین استفاده کنید.",
    type: "info",
    read: true,
    createdAt: Date.now() - 1000 * 60 * 60 * 24,
    icon: "Headphones",
  },
]

export const useNotificationStore = create<NotificationState>((set, get) => ({
  items: initialNotifications,
  isOpen: false,
  unreadCount: initialNotifications.filter((n) => !n.read).length,
  add: (n) =>
    set((state) => {
      const item: NotificationItem = {
        ...n,
        id: genId(),
        read: false,
        createdAt: Date.now(),
      }
      return {
        items: [item, ...state.items].slice(0, 30),
        unreadCount: state.unreadCount + 1,
      }
    }),
  markRead: (id) =>
    set((state) => {
      const items = state.items.map((n) => (n.id === id ? { ...n, read: true } : n))
      return { items, unreadCount: items.filter((n) => !n.read).length }
    }),
  markAllRead: () =>
    set((state) => ({
      items: state.items.map((n) => ({ ...n, read: true })),
      unreadCount: 0,
    })),
  remove: (id) =>
    set((state) => {
      const items = state.items.filter((n) => n.id !== id)
      return { items, unreadCount: items.filter((n) => !n.read).length }
    }),
  clear: () => set({ items: [], unreadCount: 0 }),
  setOpen: (open) => set({ isOpen: open }),
  toggle: () => set((state) => ({ isOpen: !state.isOpen })),
}))
