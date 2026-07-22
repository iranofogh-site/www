"use client"

import { useState } from "react"
import { toast } from "sonner"
import {
  Loader2, ExternalLink, CheckCircle, AlertTriangle,
  RefreshCw, Bug,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Card, CardContent, CardHeader, CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"

interface BrokenLink {
  url: string
  sourceUrl: string
  sourceType: string
  statusCode: number
  error: string
}

export function AdminBrokenLinks() {
  const [scanning, setScanning] = useState(false)
  const [links, setLinks] = useState<BrokenLink[]>([])
  const [progress, setProgress] = useState(0)
  const [totalUrls, setTotalUrls] = useState(0)
  const [checkedUrls, setCheckedUrls] = useState(0)

  async function startScan() {
    setScanning(true)
    setLinks([])
    setProgress(0)
    setCheckedUrls(0)

    try {
      const res = await fetch("/api/admin/broken-links")
      const data = await res.json()

      if (data.error) {
        toast.error(data.error)
        setScanning(false)
        return
      }

      const allUrls = data.urls || []
      setTotalUrls(allUrls.length)
      const broken: BrokenLink[] = []
      let checked = 0

      // Check in batches
      const BATCH = 10
      for (let i = 0; i < allUrls.length; i += BATCH) {
        const batch = allUrls.slice(i, i + BATCH)
        const results = await Promise.allSettled(
          batch.map(async (item: { url: string; sourceUrl: string; sourceType: string }) => {
            try {
              const controller = new AbortController()
              const timeout = setTimeout(() => controller.abort(), 8000)
              const res = await fetch(item.url, {
                method: "HEAD",
                signal: controller.signal,
              }).catch(() => {
                // fallback to GET
                return fetch(item.url, { method: "GET", signal: controller.signal })
              })
              clearTimeout(timeout)
              if (res.status >= 400) {
                return { ...item, statusCode: res.status, error: res.statusText }
              }
              return null
            } catch (e) {
              const msg = e instanceof Error ? e.message : "Connection error"
              return { ...item, statusCode: 0, error: msg }
            }
          })
        )

        for (const result of results) {
          if (result.status === "fulfilled" && result.value) {
            broken.push(result.value)
          }
        }

        checked += batch.length
        setCheckedUrls(checked)
        setProgress(Math.round((checked / allUrls.length) * 100))
        setLinks([...broken])
      }

      if (broken.length === 0) {
        toast.success("هیچ لینک شکسته‌ای یافت نشد!")
      } else {
        toast.warning(`${broken.length} لینک شکسته پیدا شد`)
      }
    } catch {
      toast.error("خطا در اسکن لینک‌ها")
    }
    setScanning(false)
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h2 className="flex items-center gap-2 text-xl font-bold">
        <Bug className="h-5 w-5" /> بررسی لینک‌های شکسته
      </h2>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">اسکن خودکار</CardTitle>
            <Button onClick={startScan} disabled={scanning}>
              {scanning ? (
                <Loader2 className="ml-2 h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="ml-2 h-4 w-4" />
              )}
              {scanning ? "در حال اسکن..." : "شروع اسکن"}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {scanning && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>در حال بررسی...</span>
                <span>{checkedUrls} از {totalUrls}</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          )}

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <AlertTriangle className="h-4 w-4" />
            این ابزار لینک‌های داخلی و خارجی سایت را بررسی می‌کند
          </div>
        </CardContent>
      </Card>

      {links.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              {links.length} لینک شکسته
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {links.map((link, idx) => (
                <div key={idx} className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-amber-700">HTTP {link.statusCode || "ERR"}</span>
                        <Badge variant="outline" className="text-[10px]">{link.sourceType}</Badge>
                      </div>
                      <p className="mt-1 truncate text-xs font-mono text-amber-900">{link.url}</p>
                      <p className="text-[10px] text-amber-600">منبع: {link.sourceUrl}</p>
                      {link.error && <p className="text-[10px] text-amber-500">{link.error}</p>}
                    </div>
                    <a href={link.url} target="_blank" rel="noopener noreferrer" className="shrink-0">
                      <ExternalLink className="h-3 w-3 text-amber-500" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {!scanning && links.length === 0 && (
        <Card>
          <CardContent className="py-8 text-center text-sm text-muted-foreground">
            <CheckCircle className="mx-auto mb-2 h-8 w-8 text-green-400" />
            دکمه &ldquo;شروع اسکن&rdquo; را بزنید تا لینک‌های شکسته بررسی شوند
          </CardContent>
        </Card>
      )}
    </div>
  )
}
