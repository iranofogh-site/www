import fs from "fs"
import path from "path"

const DATA_DIR = path.join(process.cwd(), "data")
const ORDERS_FILE = path.join(DATA_DIR, "orders.json")

export interface StoreOrderItem {
  id: string
  orderId: string
  productId: string | null
  name: string
  price: number
  qty: number
}

export interface StoreOrder {
  id: string
  orderId: string
  customerName: string
  customerPhone: string
  customerEmail: string | null
  address: string
  city: string
  postalCode: string | null
  notes: string | null
  items: StoreOrderItem[]
  subtotal: number
  discount: number
  shipping: number
  total: number
  status: string
  paymentMethod: string
  createdAt: string
  updatedAt: string
}

function ensureFile(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true })
  }
  if (!fs.existsSync(ORDERS_FILE)) {
    fs.writeFileSync(
      ORDERS_FILE,
      JSON.stringify({ orders: [] }, null, 2),
      "utf-8",
    )
  }
}

function readAll(): StoreOrder[] {
  try {
    ensureFile()
    const raw = fs.readFileSync(ORDERS_FILE, "utf-8")
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed.orders) ? parsed.orders : []
  } catch {
    return []
  }
}

function writeAll(orders: StoreOrder[]): void {
  ensureFile()
  fs.writeFileSync(ORDERS_FILE, JSON.stringify({ orders }, null, 2), "utf-8")
}

export function listOrders(status?: string): StoreOrder[] {
  let orders = readAll().sort((a, b) => (a.createdAt > b.createdAt ? -1 : 1))
  if (status && status !== "all") {
    orders = orders.filter((o) => o.status === status)
  }
  return orders
}

export function getOrderById(id: string): StoreOrder | undefined {
  return readAll().find((o) => o.id === id)
}

export function createOrder(
  data: Partial<StoreOrder> & {
    customerName: string
    customerPhone: string
    items: StoreOrderItem[]
    total: number
  },
): { ok: boolean; order?: StoreOrder; error?: string } {
  if (!data.customerName?.trim()) return { ok: false, error: "نام مشتری الزامی است" }
  if (!data.customerPhone?.trim()) return { ok: false, error: "تلفن مشتری الزامی است" }
  if (!Array.isArray(data.items) || data.items.length === 0)
    return { ok: false, error: "سفارش باید حداقل یک آیتم داشته باشد" }

  const id = `o-${Date.now()}`
  const orderId = `IO-${Date.now().toString(36).toUpperCase()}`
  const now = new Date().toISOString()

  const order: StoreOrder = {
    id,
    orderId,
    customerName: data.customerName.trim(),
    customerPhone: data.customerPhone.trim(),
    customerEmail: data.customerEmail || null,
    address: data.address || "",
    city: data.city || "",
    postalCode: data.postalCode || null,
    notes: data.notes || null,
    items: data.items,
    subtotal: data.subtotal ?? data.total,
    discount: data.discount ?? 0,
    shipping: data.shipping ?? 0,
    total: data.total,
    status: "pending",
    paymentMethod: data.paymentMethod === "online" ? "online" : "cod",
    createdAt: now,
    updatedAt: now,
  }

  const orders = readAll()
  orders.unshift(order)
  writeAll(orders)
  return { ok: true, order }
}

export function updateOrder(
  id: string,
  data: Partial<StoreOrder>,
): { ok: boolean; order?: StoreOrder; error?: string } {
  const orders = readAll()
  const idx = orders.findIndex((o) => o.id === id)
  if (idx < 0) return { ok: false, error: "سفارش یافت نشد" }

  const o = orders[idx]
  if (data.status !== undefined) o.status = data.status
  if (data.customerName !== undefined) o.customerName = data.customerName.trim()
  if (data.customerPhone !== undefined) o.customerPhone = data.customerPhone.trim()
  if (data.customerEmail !== undefined) o.customerEmail = data.customerEmail
  if (data.address !== undefined) o.address = data.address
  if (data.city !== undefined) o.city = data.city
  if (data.postalCode !== undefined) o.postalCode = data.postalCode
  if (data.notes !== undefined) o.notes = data.notes
  if (data.shipping !== undefined) o.shipping = data.shipping
  if (data.discount !== undefined) o.discount = data.discount
  if (data.paymentMethod !== undefined) o.paymentMethod = data.paymentMethod
  o.updatedAt = new Date().toISOString()

  writeAll(orders)
  return { ok: true, order: o }
}

export function deleteOrder(id: string): boolean {
  const orders = readAll()
  const filtered = orders.filter((o) => o.id !== id)
  if (filtered.length === orders.length) return false
  writeAll(filtered)
  return true
}

export function seedFromStatic(): void {
  const orders = readAll()
  if (orders.length > 0) return

  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { orders: staticOrders } = require("@/data/orders") as {
      orders: StoreOrder[]
    }
    if (!Array.isArray(staticOrders) || staticOrders.length === 0) return

    const now = new Date().toISOString()
    const seeded = staticOrders.map((o) => ({
      ...o,
      createdAt: o.createdAt || now,
      updatedAt: o.updatedAt || now,
    }))
    writeAll(seeded)
  } catch {
    // static data not available — silently skip seeding
  }
}
