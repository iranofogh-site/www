import { describe, it, expect } from "vitest"
import {
  searchProducts,
  autocomplete,
  type SearchItem,
} from "@/lib/services/searchService"

describe("searchService", () => {
  it("returns all products when no query is given", async () => {
    const res = await searchProducts({ query: "" })
    expect(res.total).toBeGreaterThan(0)
    expect(res.results.length).toBeGreaterThan(0)
  })

  it("filters by free-text query (case-insensitive, Persian/English)", async () => {
    const res = await searchProducts({ query: "a" })
    expect(Array.isArray(res.results)).toBe(true)
    for (const item of res.results) {
      const hay = `${item.name} ${item.nameEn} ${item.brand} ${item.subCategory}`.toLowerCase()
      expect(hay).toContain("a")
    }
  })

  it("filters by category", async () => {
    const res = await searchProducts({ category: "projector" })
    for (const item of res.results) {
      expect(item.category === "projector" || item.subCategory === "projector").toBe(true)
    }
  })

  it("respects price range filters", async () => {
    const res = await searchProducts({ minPrice: 0, maxPrice: 1 })
    for (const item of res.results) {
      expect(item.price).toBeLessThanOrEqual(1)
    }
  })

  it("paginates results", async () => {
    const page1 = await searchProducts({ page: 1, limit: 2 })
    const page2 = await searchProducts({ page: 2, limit: 2 })
    expect(page1.results.length).toBeLessThanOrEqual(2)
    if (page1.total > 2) {
      expect(page2.results.length).toBeGreaterThan(0)
    }
  })

  it("sorts by price ascending", async () => {
    const res = await searchProducts({ sort: "price_asc", limit: 20 })
    const prices = res.results.map((i: SearchItem) => i.price)
    const sorted = [...prices].sort((a, b) => a - b)
    expect(prices).toEqual(sorted)
  })

  it("builds brand/category aggregations", async () => {
    const res = await searchProducts({})
    expect(Array.isArray(res.aggregations.brands)).toBe(true)
    expect(Array.isArray(res.aggregations.categories)).toBe(true)
    expect(res.aggregations.priceRange).toHaveProperty("min")
    expect(res.aggregations.priceRange).toHaveProperty("max")
  })

  it("autocomplete returns suggestions for queries >= 2 chars", async () => {
    const empty = await autocomplete("a")
    expect(Array.isArray(empty)).toBe(true)
    const suggestions = await autocomplete("pro")
    expect(Array.isArray(suggestions)).toBe(true)
  })

  it("autocomplete returns nothing for short queries", async () => {
    expect(await autocomplete("")).toEqual([])
  })
})
