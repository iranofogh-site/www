// ─── Tax Service ─────────────────────────────────────────────────
// Business logic for tax rules, previously inline in
// src/app/api/admin/tax/route.ts. Persists to data/tax-rules.json.

import fs from "fs"
import path from "path"

const DATA_DIR = path.join(process.cwd(), "data")
const FILE = path.join(DATA_DIR, "tax-rules.json")

export interface TaxRule {
  id: string
  name: string
  rate: number
  type: string
  region: string
  productCategory: string
  isActive: boolean
  priority: number
  createdAt: string
}

function ensureFile(): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
  if (!fs.existsSync(FILE)) fs.writeFileSync(FILE, "[]", "utf-8")
}

export function listTaxRules(): TaxRule[] {
  ensureFile()
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf-8")) as TaxRule[]
  } catch {
    return []
  }
}

export function createTaxRule(body: Partial<TaxRule>): TaxRule {
  const rules = listTaxRules()
  const rule: TaxRule = {
    id: `tax-${Date.now()}`,
    name: body.name || "بدون عنوان",
    rate: Number(body.rate) || 0,
    type: body.type || "percent",
    region: body.region || "all",
    productCategory: body.productCategory || "all",
    isActive: body.isActive !== false,
    priority: body.priority || 0,
    createdAt: new Date().toISOString(),
  }
  rules.push(rule)
  writeTaxRules(rules)
  return rule
}

export function updateTaxRule(id: string, body: Partial<TaxRule>): void {
  let rules = listTaxRules()
  rules = rules.map((r) => (r.id === id ? { ...r, ...body, id: r.id } : r))
  writeTaxRules(rules)
}

export function deleteTaxRule(id: string): void {
  const rules = listTaxRules().filter((r) => r.id !== id)
  writeTaxRules(rules)
}

function writeTaxRules(rules: TaxRule[]): void {
  ensureFile()
  fs.writeFileSync(FILE, JSON.stringify(rules, null, 2), "utf-8")
}
