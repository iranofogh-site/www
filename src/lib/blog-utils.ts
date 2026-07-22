import fs from "fs"
import path from "path"

const PUBLIC_DIR = path.join(process.cwd(), "public")
const BLOG_DIR = path.join(PUBLIC_DIR, "images", "blog")
const BSOLAR_DIR = path.join(PUBLIC_DIR, "images", "b-solar")

function isRemote(url: string): boolean {
  return /^https?:\/\//i.test(url)
}

function fileExists(relPath: string): boolean {
  if (!relPath || isRemote(relPath)) return true
  try {
    return fs.existsSync(path.join(PUBLIC_DIR, relPath.replace(/^\/+/, "")))
  } catch {
    return false
  }
}

function readDirImages(dir: string): string[] {
  try {
    return fs
      .readdirSync(dir)
      .filter((f: string) => /\.(png|jpg|jpeg|webp)$/i.test(f))
      .filter((f: string) => !/\s/.test(f))
      .sort()
      .map((f: string) => {
        const rel = path.relative(PUBLIC_DIR, dir).split(path.sep).join("/")
        return "/" + rel + "/" + f
      })
  } catch {
    return []
  }
}

function slugHash(slug: string): number {
  return Math.abs(slug.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0))
}

function fillFromPool(pool: string[], slug: string, count: number, used: Set<string>): string[] {
  const out: string[] = []
  if (pool.length === 0) return out
  const base = slugHash(slug)
  let i = 0
  while (out.length < count && i < pool.length) {
    const candidate = pool[(base + i * 7) % pool.length]
    if (!used.has(candidate)) {
      used.add(candidate)
      out.push(candidate)
    }
    i++
  }
  return out
}

export function getLocalImageForArticle(slug: string, index: number): string {
  const pool = readDirImages(BLOG_DIR)
  if (pool.length === 0) return "/images/blog/unnamed-2.png"
  const idx = Math.abs(slug.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0)) % pool.length
  return pool[idx]
}

export function getBlogArticleImages(
  slug: string,
  index: number,
  originalImages: string[],
): string[] {
  const blogPool = readDirImages(BLOG_DIR)
  const solarPool = readDirImages(BSOLAR_DIR)

  const result: string[] = []
  const used = new Set<string>()

  for (const img of originalImages || []) {
    if (result.length >= 4) break
    if (isRemote(img)) continue
    if (fileExists(img) && !used.has(img)) {
      used.add(img)
      result.push(img)
    }
  }

  if (result.length < 4) {
    for (const img of fillFromPool(blogPool, slug, 4 - result.length, used)) {
      result.push(img)
    }
  }

  if (result.length < 4) {
    for (const img of fillFromPool(solarPool, slug, 4 - result.length, used)) {
      result.push(img)
    }
  }

  if (result.length === 0) {
    result.push("/images/blog/unnamed-2.png")
  }

  return result
}
