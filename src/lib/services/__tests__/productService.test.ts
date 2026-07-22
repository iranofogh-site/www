import { describe, it, expect, vi } from "vitest"

vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => null,
}))

import {
  applyFlashSaleFilters,
  getProductById,
  getProductBySlug,
  getProductList,
} from "../productService"

describe("applyFlashSaleFilters", () => {
  const items = [
    { price: 100, oldPrice: 150 },
    { price: 200 },
    { price: 50, flashSale: true },
  ]

  it("returns all products when flashSale is false", () => {
    expect(applyFlashSaleFilters(items, false)).toHaveLength(3)
  })

  it("keeps only discounted / flash-sale products when flashSale is true", () => {
    const result = applyFlashSaleFilters(items, true)
    expect(result).toHaveLength(2)
    expect(result.every((p) => "flashSale" in p || p.oldPrice != null)).toBe(true)
  })
})

describe("productService (static fallback)", () => {
  it("getProductList returns the static product catalog", async () => {
    const { products } = await getProductList()
    expect(Array.isArray(products)).toBe(true)
    expect(products.length).toBeGreaterThan(0)
  })

  it("getProductList filters by category", async () => {
    const { products } = await getProductList("projector")
    expect(products.length).toBeGreaterThan(0)
    expect(products.every((p) => p.category === "projector")).toBe(true)
  })

  it("getProductList applies the flash-sale filter", async () => {
    const { products } = await getProductList(null, true)
    expect(products.every((p) => p.flashSale || (p.oldPrice != null && p.oldPrice > p.price))).toBe(true)
  })

  it("getProductById returns a product by id", async () => {
    const product = await getProductById("p1")
    expect(product).not.toBeNull()
    expect(product?.id).toBe("p1")
  })

  it("getProductById returns null for unknown id", async () => {
    expect(await getProductById("does-not-exist")).toBeNull()
  })

  it("getProductBySlug returns the product with related items", async () => {
    const result = await getProductBySlug("tvi-132-full-hd-19201080")
    expect(result).not.toBeNull()
    expect(result?.product.slug).toBe("tvi-132-full-hd-19201080")
    expect(Array.isArray(result?.products)).toBe(true)
    expect(result?.products.length).toBeGreaterThanOrEqual(1)
  })

  it("getProductBySlug returns null for unknown slug", async () => {
    expect(await getProductBySlug("unknown-slug")).toBeNull()
  })
})
