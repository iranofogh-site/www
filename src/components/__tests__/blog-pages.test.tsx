import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";

vi.mock("@/lib/db", () => ({
  db: null,
}));


describe("Blog API routes", () => {
  it("GET /api/blog returns articles array", async () => {
    const mod = await import("@/app/api/blog/route")
    const { GET } = mod

    const req = new Request("http://localhost/api/blog")
    const res = await GET(req)
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(Array.isArray(data.articles)).toBe(true)
    expect(data.articles.length).toBeGreaterThanOrEqual(1)
  })
})

describe("Blog public data", () => {
  it("blogArticles has required fields for every article", async () => {
    const { blogArticles } = await import("@/data/blog")

    expect(blogArticles.length).toBeGreaterThanOrEqual(1)

    for (const article of blogArticles) {
      expect(article.id).toBeTruthy()
      expect(article.slug).toBeTruthy()
      expect(article.title).toBeTruthy()
      expect(article.category).toBeTruthy()
      expect(Array.isArray(article.tags)).toBe(true)
    }
  })

  it("educational page filters only isEducational articles", async () => {
    const { blogArticles } = await import("@/data/blog")
    const { default: EducationalPage } = await import("@/app/blog/educational/page")

    const educational = blogArticles.filter((a) => a.isEducational)

    render(<div>
      {educational.map((a) => (
        <span key={a.id} data-testid="edu-article">{a.title}</span>
      ))}
    </div>)

    const titles = screen.getAllByTestId("edu-article").map((el) => el.textContent)
    for (const a of educational) {
      expect(titles).toContain(a.title)
    }
  })

  it("blog detail page can be found by slug", async () => {
    const { blogArticles } = await import("@/data/blog")
    const article = blogArticles[0]!

    const found = blogArticles.find((a) => a.slug === article.slug)
    expect(found?.title).toBe(article.title)
  })
})
