import { describe, it, expect, vi, beforeEach } from "vitest"

// Shared in-memory fake DB (hoisted so the mock factory can close over it).
const h = vi.hoisted(() => {
  const db = {
    products: { p1: { stock: 10 }, p2: { stock: 0 } } as Record<string, { stock: number }>,
    stock_movements: [] as any[],
  }
  return {
    db,
    reset() {
      db.products = { p1: { stock: 10 }, p2: { stock: 0 } }
      db.stock_movements = []
    },
  }
})

vi.mock("@/lib/supabase/admin", () => {
  function makeClient() {
    let table = ""
    let lastProductId: any = null
    let filterProductId: any = null
    let filterType: any = null
    let pending: { kind: "update"; vals: any } | null = null
    const chain: any = {}

    chain.from = (t: string) => {
      table = t
      lastProductId = null
      filterProductId = null
      filterType = null
      pending = null
      return chain
    }
    chain.select = () => chain
    chain.order = () => chain
    chain.gte = () => chain
    chain.lte = () => chain
    chain.eq = (col: string, val: any) => {
      if (pending?.kind === "update" && table === "products" && col === "id") {
        if (h.db.products[val]) h.db.products[val] = { ...h.db.products[val], ...pending.vals }
        pending = null
        return chain
      }
      if (table === "products" && col === "id") lastProductId = val
      if (table === "stock_movements" && col === "product_id") filterProductId = val
      if (table === "stock_movements" && col === "type") filterType = val
      return chain
    }
    chain.insert = (row: any) => {
      if (table === "stock_movements") {
        const rec = {
          id: "m_" + (h.db.stock_movements.length + 1),
          created_at: new Date().toISOString(),
          ...row,
        }
        h.db.stock_movements.push(rec)
      }
      return chain
    }
    chain.update = (vals: any) => {
      pending = { kind: "update", vals }
      return chain
    }
    chain.single = async () => {
      if (table === "products") {
        const p = h.db.products[lastProductId]
        if (!p) return { data: null, error: { message: "not found" } }
        return { data: { stock: p.stock }, error: null }
      }
      if (table === "stock_movements") {
        return {
          data: h.db.stock_movements[h.db.stock_movements.length - 1] ?? null,
          error: null,
        }
      }
      return { data: null, error: null }
    }
    chain.range = chain.limit = async () => {
      let rows = [...h.db.stock_movements]
      if (filterProductId) rows = rows.filter((r) => r.product_id === filterProductId)
      if (filterType) rows = rows.filter((r) => r.type === filterType)
      return { data: rows, error: null }
    }
    return chain
  }
  return { createAdminClient: () => makeClient() }
})

import { recordMovement, listMovements } from "@/lib/inventory"

describe("inventory ledger logic", () => {
  beforeEach(() => h.reset())

  it("'in' increases stock and logs movement", async () => {
    const r = await recordMovement({ productId: "p1", type: "in", quantity: 5 })
    expect(r.error).toBeUndefined()
    expect(r.balance).toBe(15)
    expect(h.db.products.p1.stock).toBe(15)
    expect(r.movement?.type).toBe("in")
    expect(r.movement?.quantity).toBe(5)
    expect(r.movement?.balance_after).toBe(15)
  })

  it("'out' decreases stock and clamps at zero", async () => {
    const r = await recordMovement({ productId: "p1", type: "out", quantity: 20 })
    expect(r.balance).toBe(0)
    expect(h.db.products.p1.stock).toBe(0)
  })

  it("'return' adds stock back", async () => {
    const r = await recordMovement({ productId: "p1", type: "return", quantity: 3 })
    expect(r.balance).toBe(13)
    expect(h.db.products.p1.stock).toBe(13)
  })

  it("'waste' subtracts from stock", async () => {
    const r = await recordMovement({ productId: "p1", type: "waste", quantity: 4 })
    expect(r.balance).toBe(6)
    expect(h.db.products.p1.stock).toBe(6)
  })

  it("'adjust' sets absolute stock and computes delta", async () => {
    const r = await recordMovement({ productId: "p1", type: "adjust", newStock: 3 })
    expect(r.balance).toBe(3)
    expect(r.movement?.quantity).toBe(7)
    expect(h.db.products.p1.stock).toBe(3)
  })

  it("'adjust' with no change records nothing", async () => {
    const r = await recordMovement({ productId: "p1", type: "adjust", newStock: 10 })
    expect(r.movement).toBeUndefined()
    expect(h.db.stock_movements.length).toBe(0)
  })

  it("rejects non-positive quantity", async () => {
    const r = await recordMovement({ productId: "p1", type: "out", quantity: 0 })
    expect(r.error).toBeTruthy()
  })

  it("requires newStock for adjust", async () => {
    const r = await recordMovement({ productId: "p1", type: "adjust" })
    expect(r.error).toBeTruthy()
  })

  it("listMovements returns filtered movements", async () => {
    await recordMovement({ productId: "p1", type: "in", quantity: 2 })
    await recordMovement({ productId: "p1", type: "out", quantity: 1 })
    const { movements } = await listMovements({ productId: "p1", type: "in" })
    expect(movements.length).toBe(1)
    expect(movements[0].type).toBe("in")
  })
})
