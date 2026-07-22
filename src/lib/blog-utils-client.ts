function isRemote(url: string): boolean {
  return /^https?:\/\//i.test(url)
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

export function getBlogArticleImages(
  slug: string,
  index: number,
  originalImages: string[],
  blogPool: string[] = [],
  solarPool: string[] = [],
): string[] {
  const result: string[] = []
  const used = new Set<string>()

  for (const img of originalImages || []) {
    if (result.length >= 4) break
    if (isRemote(img)) continue
    if (!used.has(img)) {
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
