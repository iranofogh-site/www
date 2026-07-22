import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"]

/** Convert any number/string's digits to Persian */
export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => persianDigits[Number(d)])
}

/** Format price in Toman with thousands separators and Persian digits */
export function formatPrice(price: number): string {
  if (price == null || isNaN(price)) return "۰ تومان"
  return toPersianDigits(price.toLocaleString("en-US")) + " تومان"
}

/** Format a compact price (e.g. ۱۲٫۵ میلیون تومان) */
export function formatPriceCompact(price: number): string {
  if (price >= 1000000) {
    const m = price / 1000000
    const rounded = m % 1 === 0 ? m.toFixed(0) : m.toFixed(1)
    return toPersianDigits(rounded) + " میلیون تومان"
  }
  if (price >= 1000) {
    return toPersianDigits(Math.round(price / 1000)) + " هزار تومان"
  }
  return toPersianDigits(price) + " تومان"
}

/** Calculate discount percentage */
export function discountPercent(price: number, oldPrice?: number): number {
  if (!oldPrice || oldPrice <= price) return 0
  return Math.round(((oldPrice - price) / oldPrice) * 100)
}

/** Format a number with Persian digits and separators */
export function formatNumber(n: number): string {
  return toPersianDigits(n.toLocaleString("en-US"))
}

/** Split a product name: first <=6 words as title, the rest as a description line */
export function splitProductName(full: string): { title: string; rest: string } {
  const words = (full || "").trim().split(/\s+/)
  if (words.length <= 6) return { title: full, rest: "" }
  return { title: words.slice(0, 6).join(" "), rest: words.slice(6).join(" ") }
}

/** Star rating display helper */
export function renderStars(rating: number): { full: number; half: boolean; empty: number } {
  const full = Math.floor(rating)
  const half = rating - full >= 0.5
  const empty = 5 - full - (half ? 1 : 0)
  return { full, half, empty }
}
