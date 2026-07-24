// Core domain types for Iran Ofogh store

export type CategoryId =
  | "projector"
  | "solar"
  | "pc"
  | "security"

export interface Category {
  id: CategoryId
  slug: string
  name: string // Persian
  nameEn: string
  tagline: string
  description: string
  icon: string // lucide icon name handled in component
  color: string // tailwind gradient classes
  accent: string // hex for accents
  image?: string // hero background image
}

export interface Brand {
  id: string
  name: string
  nameFa?: string
  logoText: string
  category: CategoryId | "multi"
}

export interface Product {
  id: string
  slug: string
  name: string // Persian
  nameEn: string
  brand: string
  category: CategoryId
  subCategory: string // Persian e.g. "پروژکتور", "دوربین دام", "پنل خورشیدی", "مانیتور"
  price: number // Toman
  oldPrice?: number
  costPrice?: number
  rating: number
  reviewCount: number
  stock: number
  badge?: string // e.g. "پرفروش", "جدید", "تخفیف"
  shortDesc: string
  description?: string
  features: string[]
  specs: { label: string; value: string }[]
  tags: string[]
  image?: string // optional real product image path
  images?: string[] // optional multiple product image paths
  video?: string // optional product video path
  featured?: boolean
  bestSeller?: boolean
  isNew?: boolean
  flashSale?: boolean
}

export interface Testimonial {
  id: string
  name: string
  role: string
  city: string
  rating: number
  text: string
  initial: string
}

export interface Faq {
  id: string
  question: string
  answer: string
  category: string
}

export interface Stat {
  label: string
  value: string
  suffix: string
  icon: string
  image?: string // optional illustration path instead of icon
}

export interface NavLink {
  label: string
  href: string
  category?: CategoryId
  icon?: string
}

export interface OrderItem {
  name: string
  price: number
  qty: number
  image?: string
}

export interface Order {
  id: string
  orderId: string
  customerName: string
  customerPhone: string
  items: OrderItem[]
  subtotal: number
  discount: number
  shipping: number
  total: number
  status: string
  paymentMethod: string
  shippingMethod?: string
  createdAt: string
}
