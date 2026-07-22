import { test, expect } from "@playwright/test";

test.describe("وبلاگ — ناوبری و نمایش (Blog Navigation)", () => {
  test("لیست وبلاگ رندر می‌شود، ورود به جزئیات و هدر/فوتر حضور دارند", async ({ page }) => {
    const externalImageHosts: string[] = []
    page.on("request", (request) => {
      const url = request.url()
      if (/\.(png|jpe?g|webp|gif|avif)(\?|$)/i.test(url) && /^https?:\/\//i.test(url)) {
        try {
          const host = new URL(url).hostname
          if (host !== new URL(page.url() || "http://localhost:3000").hostname) {
            externalImageHosts.push(url)
          }
        } catch {
          externalImageHosts.push(url)
        }
      }
    })

    await page.goto("/blog")
    await page.waitForLoadState("networkidle")

    await expect(page.getByRole("heading", { name: "وبلاگ ایران افق" })).toBeVisible()

    const postLinks = page.locator('a[href*="/blog/"]')
    await expect(postLinks.first()).toBeVisible()
    const postCount = await postLinks.count()
    expect(postCount).toBeGreaterThan(0)

    await expect(page.getByText("ایران افق").first()).toBeVisible()
    await expect(page.locator("#footer")).toBeVisible()

    await postLinks.first().click()
    await page.waitForLoadState("networkidle")

    await expect(page.locator("h1").first()).toBeVisible()

    const heroImage = page.locator("article img").first()
    await expect(heroImage).toBeVisible()
    const heroSrc = (await heroImage.getAttribute("src")) || ""
    expect(heroSrc.startsWith("/")).toBeTruthy()

    expect(externalImageHosts).toEqual([])
  })

  test("صفحه آموزشی مقالات را نمایش می‌دهد", async ({ page }) => {
    await page.goto("/blog/educational")
    await page.waitForLoadState("networkidle")

    await expect(page.getByRole("heading", { name: "مطالب آموزشی" })).toBeVisible()

    const articles = page.locator('a[href*="/blog/"]')
    await expect(articles.first()).toBeVisible()
    expect(await articles.count()).toBeGreaterThan(0)
  })

  test("هر پست جزئیات: مقاله کامل با h1 و تصویر محلی هدر", async ({ page }) => {
    const externalImageHosts: string[] = []
    page.on("request", (request) => {
      const url = request.url()
      if (/\.(png|jpe?g|webp|gif|avif)(\?|$)/i.test(url) && /^https?:\/\//i.test(url)) {
        try {
          const host = new URL(url).hostname
          if (host !== new URL(page.url() || "http://localhost:3000").hostname) {
            externalImageHosts.push(url)
          }
        } catch {
          externalImageHosts.push(url)
        }
      }
    })

    await page.goto("/blog")
    await page.waitForLoadState("networkidle")

    const postLinks = page.locator('a[href*="/blog/"]')
    await expect(postLinks.first()).toBeVisible()
    expect(await postLinks.count()).toBeGreaterThanOrEqual(2)

    await postLinks.first().click()
    await page.waitForLoadState("networkidle")

    await expect(page.locator("article")).toBeVisible()
    await expect(page.locator("article h1").first()).toBeVisible()

    const heroImage = page.locator("article img").first()
    await expect(heroImage).toBeVisible()
    const heroSrc = (await heroImage.getAttribute("src")) || ""
    expect(heroSrc.startsWith("/")).toBeTruthy()

    expect(externalImageHosts).toEqual([])
  })

  test("هدر سایت و فوتر در صفحات وبلاگ حضور دارند", async ({ page }) => {
    await page.goto("/blog")
    await page.waitForLoadState("networkidle")

    await expect(page.locator("header").first()).toBeVisible()
    await expect(page.getByRole("banner")).toBeVisible()
    await expect(page.locator("#footer")).toBeVisible()
  })
})
