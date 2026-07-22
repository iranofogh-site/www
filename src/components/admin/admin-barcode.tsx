"use client"

/* eslint-disable @next/next/no-img-element */
import { useState, useEffect } from "react"
import { Barcode, Download, Search, Printer } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface Product {
  id: string
  name: string
  slug: string
  sku: string | null
  price: number
}

export function AdminBarcode() {
  const [products, setProducts] = useState<Product[]>([])
  const [search, setSearch] = useState("")
  const [selected, setSelected] = useState<Product | null>(null)
  const [barcodeSvg, setBarcodeSvg] = useState("")
  const [qrValue, setQrValue] = useState("")

  useEffect(() => {
    fetch("/api/admin/products?limit=500")
      .then((r) => r.json())
      .then((data) => setProducts((data.products || []).filter((p: Product) => p.id || p.sku)))
      .catch(() => {
        /* empty */
      })
  }, [])

  function generateBarcode(product: Product) {
    setSelected(product)
    const code = product.sku || product.id.replace(/\D/g, "").slice(0, 12)
    setQrValue(`${window.location.origin}/products/${product.slug}`)
    
    // Generate a simple barcode SVG (Code 128-like visual representation)
      let x = 0
    const coded = code.split("").map((c) => {
      const n = Number.parseInt(c) || 0
      const w = 2 + n
      const bar = `<rect x="${x}" y="0" width="${w}" height="60" fill="#000"/>`
      const space = `<rect x="${x + w}" y="0" width="2" height="60" fill="#fff"/>`
      x += w + 2
      return bar + space
    }).join("")
    
    const totalWidth = Math.max(x, 200)
    setBarcodeSvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="80" viewBox="0 0 ${totalWidth} 80">
      <rect width="${totalWidth}" height="80" fill="#fff"/>
      ${coded}
      <text x="${totalWidth / 2}" y="75" text-anchor="middle" font-family="monospace" font-size="10" fill="#000">${code}</text>
    </svg>`)
  }

  function downloadSvg() {
    if (!barcodeSvg) return
    const blob = new Blob([barcodeSvg], { type: "image/svg+xml" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url; a.download = `barcode-${selected?.sku || selected?.id}.svg`
    a.click()
    URL.revokeObjectURL(url)
  }

  function printBarcode() {
    if (!barcodeSvg) return
    const w = window.open("", "_blank")
    if (w) {
      w.document.write(`<html><head><title>بارکد</title></head><body style="text-align:center;padding:20px">${barcodeSvg}</body></html>`)
      w.document.close()
      w.print()
    }
  }

  const filtered = products.filter((p) =>
    p.name?.toLowerCase().includes(search.toLowerCase()) || p.sku?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm"><Barcode size={16} />بارکد و QR Code محصولات</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex gap-2">
            <div className="relative flex-1">
              <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input placeholder="جستجوی محصول..." value={search} onChange={(e) => setSearch(e.target.value)} className="pr-9 text-sm" />
            </div>
          </div>

          <div className="mb-4 max-h-40 overflow-y-auto rounded-lg border border-slate-200">
            {filtered.slice(0, 20).map((p) => (
              <button
                key={p.id}
                onClick={() => generateBarcode(p)}
                className={`flex w-full items-center justify-between px-3 py-2 text-right text-xs transition-colors hover:bg-slate-50 ${selected?.id === p.id ? "bg-violet-50 text-violet-700" : "text-slate-700"}`}
              >
                <span>{p.name}</span>
                <span className="text-[10px] text-slate-400">{p.sku || "-"}</span>
              </button>
            ))}
          </div>

          {barcodeSvg && (
            <div className="rounded-lg border border-slate-200 p-4 text-center">
              <div className="mb-3 flex justify-center" dangerouslySetInnerHTML={{ __html: barcodeSvg }} />
              {qrValue && (
                <div className="mb-3">
                  <div className="mb-1 text-xs text-slate-500">QR Code: {qrValue}</div>
                  <img src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(qrValue)}`} alt="QR" className="mx-auto" />
                </div>
              )}
              <div className="flex justify-center gap-2">
                <Button size="sm" variant="outline" onClick={downloadSvg}><Download size={12} /> دانلود</Button>
                <Button size="sm" variant="outline" onClick={printBarcode}><Printer size={12} /> چاپ</Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
