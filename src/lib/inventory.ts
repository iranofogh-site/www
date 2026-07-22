import { createAdminClient } from "@/lib/supabase/admin"

export type MovementType = "in" | "out" | "return" | "waste" | "adjust"

export const MOVEMENT_LABELS: Record<MovementType, string> = {
  in: "ورود کالا",
  out: "خروج (فروش)",
  return: "مرجوعی",
  waste: "ضایعات",
  adjust: "تعدیل انبار",
}

export interface RecordMovementInput {
  productId: string
  type: MovementType
  quantity?: number
  newStock?: number
  reference?: string | null
  note?: string | null
  createdBy?: string | null
}

export interface MovementRow {
  id: string
  product_id: string
  type: MovementType
  quantity: number
  balance_after: number
  reference: string | null
  note: string | null
  created_by: string | null
  created_at: string
  product?: { name: string; slug: string } | null
}

export interface ListMovementsOptions {
  productId?: string
  type?: MovementType
  from?: string
  to?: string
  limit?: number
  offset?: number
}

function clampNonNegative(n: number): number {
  if (Number.isNaN(n) || n < 0) return 0
  return Math.floor(n)
}

export async function recordMovement(input: RecordMovementInput): Promise<
  { movement?: MovementRow; balance?: number; error?: string }
> {
  const supabase = createAdminClient()
  if (!supabase) return { error: "Supabase در دسترس نیست" }

  const { data: product, error: pe } = await supabase
    .from("products")
    .select("stock")
    .eq("id", input.productId)
    .single()
  if (pe || !product) return { error: pe?.message || "محصول یافت نشد" }

  const current = clampNonNegative(Number((product as any).stock))

  let qty = 0
  let balance = current

  switch (input.type) {
    case "in":
    case "return":
      qty = Math.abs(Number(input.quantity) || 0)
      balance = current + qty
      break
    case "out":
    case "waste":
      qty = Math.abs(Number(input.quantity) || 0)
      balance = clampNonNegative(current - qty)
      break
    case "adjust": {
      const target = Number(input.newStock)
      if (Number.isNaN(target)) return { error: "برای تعدیل، موجودی جدید الزامی است" }
      balance = clampNonNegative(target)
      qty = Math.abs(balance - current)
      break
    }
  }

  if (input.type === "adjust" && qty === 0) {
    return { movement: undefined, balance: current }
  }
  if (input.type !== "adjust" && qty <= 0) {
    return { error: "مقدار باید بزرگتر از صفر باشد" }
  }

  const { data: mv, error: me } = await supabase
    .from("stock_movements")
    .insert({
      product_id: input.productId,
      type: input.type,
      quantity: qty,
      balance_after: balance,
      reference: input.reference ?? null,
      note: input.note ?? null,
      created_by: input.createdBy ?? null,
    })
    .select("*")
    .single()
  if (me) return { error: me.message }

  const { error: ue } = await supabase
    .from("products")
    .update({ stock: balance })
    .eq("id", input.productId)
  if (ue) return { error: ue.message, movement: mv as MovementRow }

  return { movement: mv as MovementRow, balance }
}

export async function listMovements(opts: ListMovementsOptions): Promise<
  { movements: MovementRow[]; error?: string }
> {
  const supabase = createAdminClient()
  if (!supabase) return { movements: [], error: "Supabase در دسترس نیست" }

  const limit = opts.limit && opts.limit > 0 ? Math.min(opts.limit, 500) : 100

  let query = supabase
    .from("stock_movements")
    .select("*, product:products(name, slug)")
    .order("created_at", { ascending: false })

  if (opts.productId) query = query.eq("product_id", opts.productId)
  if (opts.type) query = query.eq("type", opts.type)
  if (opts.from) query = query.gte("created_at", opts.from)
  if (opts.to) query = query.lte("created_at", opts.to)

  if (opts.offset && opts.offset > 0) {
    query = query.range(opts.offset, opts.offset + limit - 1)
  } else {
    query = query.limit(limit)
  }

  const { data, error } = await query
  if (error) return { movements: [], error: error.message }
  return { movements: (data as MovementRow[]) || [] }
}
