// Shared admin-side types (mirror of Prisma models, plain JSON)

export interface AdminProduct {
  id: string
  slug?: string
  name: string
  nameEn: string
  brand: string
  category: string
  subCategory: string
  price: number
  costPrice: number | null
  oldPrice: number | null
  stock: number
  rating: number
  reviewCount: number
  badge: string | null
  shortDesc: string
  description: string
  image: string | null
  specs: string // JSON string
  features: string // JSON string
  bestSeller: boolean
  isNew: boolean
  featured: boolean
  flashSale?: boolean
  createdAt: string
  updatedAt: string
}

export interface AdminOrderItem {
  id: string
  orderId: string
  productId: string | null
  name: string
  price: number
  qty: number
}

export interface AdminOrder {
  id: string
  orderId: string
  customerName: string
  customerPhone: string
  customerEmail: string | null
  address: string
  city: string
  postalCode: string | null
  notes: string | null
  items: AdminOrderItem[]
  subtotal: number
  discount: number
  shipping: number
  total: number
  status: string
  paymentMethod: string
  createdAt: string
  updatedAt: string
}

export type SiteContentMap = Record<string, string>

export const ORDER_STATUS_LABEL: Record<string, string> = {
  pending: "در انتظار",
  confirmed: "تأیید شده",
  shipped: "ارسال شده",
  delivered: "تحویل شده",
  cancelled: "لغو شده",
}

export const ORDER_STATUS_VARIANT: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  pending: "secondary",
  confirmed: "default",
  shipped: "default",
  delivered: "default",
  cancelled: "destructive",
}

export const CATEGORY_LABEL: Record<string, string> = {
  projector: "ویدئو پروژکتور",
  solar: "برق خورشیدی",
  pc: "قطعات کامپیوتر",
  security: "امنیت و دوربین",
}

export const CONTENT_KEYS: { key: string; label: string; multiline?: boolean }[] = [
  { key: "hero_title_1", label: "عنوان اسلاید اول" },
  { key: "hero_subtitle_1", label: "زیرعنوان اسلاید اول", multiline: true },
  { key: "hero_title_2", label: "عنوان اسلاید دوم" },
  { key: "hero_subtitle_2", label: "زیرعنوان اسلاید دوم", multiline: true },
  { key: "hero_title_3", label: "عنوان اسلاید سوم" },
  { key: "hero_subtitle_3", label: "زیرعنوان اسلاید سوم", multiline: true },
  { key: "announcement", label: "نوار اعلان بالای سایت", multiline: true },
  { key: "about_title", label: "عنوان بخش درباره ما" },
  { key: "about_text", label: "متن درباره ما", multiline: true },
  { key: "footer_description", label: "توضیحات فوتر", multiline: true },
]

export interface AdminBlogArticle {
  id: string
  slug: string
  title: string
  excerpt: string
  content: string
  category: string
  author: string
  authorRole: string
  date: string
  readTime: number
  icon: string
  color: string
  tags: string[]
  isEducational: boolean
  isDownloadable: boolean
  images?: string[]
  fileUrl?: string
  fileSize?: string
  fileType?: string
}

export interface AdminDownloadFile {
  id: string
  title: string
  description: string
  fileUrl: string
  fileSize: string
  fileType: string
  icon: string
  color: string
  downloadCount: number
  createdAt: string
}
