import { describe, it, expect, beforeEach, afterEach } from "vitest"
import fs from "fs"
import os from "os"
import path from "path"

const testSlug = "__test_delete_article__"

// تست حذف واقعی با فایل موقت (بدون تغییر فایل اصلی)
describe("Blog file delete logic", () => {
  let tmpFile: string

  beforeEach(() => {
    tmpFile = path.join(os.tmpdir(), `blog-test-${Date.now()}.ts`)
    const testArticle = `export const blogArticles: BlogArticle[] = [
  {
    id: "b1",
    slug: "normal-article",
    title: "مقاله عادی",
    category: "عمومی",
    tags: [],
    isEducational: false,
    isDownloadable: false,
    images: [],
  },
  {
    id: "__test__",
    slug: "${testSlug}",
    title: "مقاله تست حذف",
    category: "عمومی",
    tags: [],
    isEducational: false,
    isDownloadable: false,
    images: [],
  },
]`
    fs.writeFileSync(tmpFile, testArticle, "utf-8")
  })

  afterEach(() => {
    if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile)
  })

  it("removes article block from blog.ts by slug", () => {
    let content = fs.readFileSync(tmpFile, "utf-8")
    expect(content).toContain(testSlug)
    expect(content).toContain("normal-article")

    // منطق حذف مشابه API
    const arrayStart = content.indexOf("blogArticles: BlogArticle[] = [")
    const afterArray = content.slice(arrayStart)
    const arrayEnd = afterArray.indexOf("\n]")
    const arrayContent = afterArray.slice(0, arrayEnd)
    const blocks = arrayContent.split(/\n\s*\{/)
    const filtered = blocks.filter((b) => {
      const blockSlug = b.match(/slug:\s*"([^"]+)"/)
      return !blockSlug || blockSlug[1] !== testSlug
    })
    const newArray = filtered.map((b, i) => (i === 0 ? b : "\n  {" + b)).join("")
    content = content.slice(0, arrayStart) + newArray + content.slice(arrayStart + arrayEnd)
    fs.writeFileSync(tmpFile, content, "utf-8")

    const after = fs.readFileSync(tmpFile, "utf-8")
    expect(after).not.toContain(testSlug)
    expect(after).toContain("normal-article")
  })
})
