import { describe, expect, it, vi, beforeEach } from "vitest"

vi.mock("@/lib/products-store", () => ({
  listProducts: vi.fn(() => []),
  createProduct: vi.fn(),
  seedFromStatic: vi.fn(),
}))

vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: vi.fn(() => null),
}))

vi.mock("@/lib/site-settings", () => ({
  getSiteSettings: vi.fn(() => ({})),
  saveSiteSettings: vi.fn((settings) => settings),
}))

describe("admin route authentication", () => {
  beforeEach(() => {
    process.env.JWT_SECRET = "unit-test-secret"
  })

  it("returns 401 for admin products without admin-token", async () => {
    const { GET } = await import("@/app/api/admin/products/route")
    const response = await GET(new Request("http://localhost/api/admin/products"))

    expect(response.status).toBe(401)
  })

  it("returns 401 for sensitive admin settings update without admin-token", async () => {
    const { PUT } = await import("@/app/api/admin/settings/route")
    const response = await PUT(new Request("http://localhost/api/admin/settings", {
      method: "PUT",
      body: JSON.stringify({ siteName: "Test" }),
    }))

    expect(response.status).toBe(401)
  })

  it("returns a safe 500 when JWT_SECRET is not configured", async () => {
    delete process.env.JWT_SECRET
    const { GET } = await import("@/app/api/admin/products/route")
    const response = await GET(new Request("http://localhost/api/admin/products"))
    const body = await response.json()

    expect(response.status).toBe(500)
    expect(body.error).toBeTruthy()
  })
})
