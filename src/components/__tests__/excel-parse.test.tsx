import { describe, it, expect } from "vitest"
import * as XLSX from "xlsx"

function parseList(value: unknown): string[] {
  if (value === undefined || value === null || String(value).trim() === "") return []
  return String(value)
    .split(/[،,|]/)
    .map((s) => s.trim())
    .filter(Boolean)
}

function parseSpecs(value: unknown): { label: string; value: string }[] {
  if (!value) return []
  return String(value)
    .split(/[،,|]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((pair) => {
      const idx = pair.indexOf(":")
      if (idx > 0) return { label: pair.slice(0, idx).trim(), value: pair.slice(idx + 1).trim() }
      return { label: pair, value: "" }
    })
}

describe("Excel parse logic", () => {
  it("parses product columns correctly", () => {
    const ws = XLSX.utils.aoa_to_sheet([
      ["نام محصول", "برند", "دسته‌بندی", "قیمت (تومان)", "ویژگی‌ها", "مشخصات"],
      ["پروژکتور X", "Epson", "projector", "12500000", "رزولوشن XGA | روشنایی 3800", "برند: اپسون | رزولوشن: XGA"],
    ])
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: "", raw: false })
    const r = rows[0]
    expect(String(r["نام محصول"])).toBe("پروژکتور X")
    expect(Number(String(r["قیمت (تومان)"]).replace(/[^0-9.]/g, ""))).toBe(12500000)
    expect(parseList(r["ویژگی‌ها"])).toEqual(["رزولوشن XGA", "روشنایی 3800"])
    expect(parseSpecs(r["مشخصات"])).toEqual([
      { label: "برند", value: "اپسون" },
      { label: "رزولوشن", value: "XGA" },
    ])
  })

  it("parses blog columns correctly", () => {
    const ws = XLSX.utils.aoa_to_sheet([
      ["عنوان", "دسته‌بندی", "تصاویر", "آموزشی"],
      ["راهنمای پروژکتور", "ویدئو پروژکتور", "/images/blog/a.png, /images/blog/b.png", "بله"],
    ])
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: "", raw: false })
    const r = rows[0]
    expect(String(r["عنوان"])).toBe("راهنمای پروژکتور")
    expect(parseList(r["تصاویر"])).toEqual(["/images/blog/a.png", "/images/blog/b.png"])
    expect(String(r["آموزشی"]).includes("بله")).toBe(true)
  })
})
