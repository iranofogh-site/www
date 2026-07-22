import { describe, it, expect, vi } from "vitest"

vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => null,
}))

import {
  createBlogPost,
  getBlogPostBySlug,
  getBlogPosts,
  getEducationalPosts,
  normalizeBlogInput,
} from "../blogService"
import { blogArticles } from "@/data/blog"

describe("blogService (static fallback)", () => {
  it("getBlogPosts returns the full static catalog", async () => {
    const articles = await getBlogPosts()
    expect(Array.isArray(articles)).toBe(true)
    expect(articles.length).toBe(blogArticles.length)
  })

  it("getBlogPosts filters by category", async () => {
    const category = blogArticles[0].category
    const articles = (await getBlogPosts(category)) as typeof blogArticles
    expect(articles.length).toBeGreaterThan(0)
    expect(articles.every((a) => a.category === category)).toBe(true)
  })

  it("getBlogPosts ignores the 'all' category", async () => {
    const articles = await getBlogPosts("all")
    expect(articles.length).toBe(blogArticles.length)
  })

  it("getBlogPostBySlug returns a single article", async () => {
    const target = blogArticles[0]
    const article = (await getBlogPostBySlug(target.slug)) as (typeof blogArticles)[number]
    expect(article).not.toBeNull()
    expect(article.slug).toBe(target.slug)
  })

  it("getBlogPostBySlug returns null for an unknown slug", async () => {
    expect(await getBlogPostBySlug("does-not-exist")).toBeNull()
  })

  it("getEducationalPosts returns only educational articles", async () => {
    const articles = (await getEducationalPosts()) as typeof blogArticles
    expect(articles.length).toBeGreaterThan(0)
    expect(articles.every((a) => a.isEducational)).toBe(true)
  })

  it("normalizeBlogInput maps camelCase input to storage shape", () => {
    const article = normalizeBlogInput({
      title: " Hello ",
      authorRole: "کارشناس",
      readTime: 9,
      isEducational: true,
    }) as Record<string, unknown>
    expect(article.title).toBe("Hello")
    expect(article.author_role).toBe("کارشناس")
    expect(article.read_time).toBe(9)
    expect(article.is_educational).toBe(true)
  })

  it("createBlogPost falls back to returning the normalized article", async () => {
    const article = (await createBlogPost({ title: "Test" })) as Record<string, unknown>
    expect(article.title).toBe("Test")
    expect(typeof article.id).toBe("string")
  })
})
