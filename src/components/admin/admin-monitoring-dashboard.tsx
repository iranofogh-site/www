"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Database,
  HardDrive,
  Server,
  Users,
  ShoppingCart,
  DollarSign,
  Package,
  RefreshCw,
  Download,
} from "lucide-react"

interface HealthData {
  healthy: boolean
  status: string
  timestamp: string
  uptime: number
  version: string
  environment: string
  database: { status: string; latencyMs: number }
  supabase: { status: string; latencyMs: number }
  redis: { status: string; latencyMs: number }
  storage: { status: string; mediaCount: number; downloadCount?: number }
  metrics: { products: number; orders: number; users: number; revenue: number }
  system: {
    node: string
    platform: string
    cpus: number
    memory: { free: number; total: number; usagePercent: string }
    loadAvg: number[]
  }
}

export function AdminMonitoringDashboard() {
  const [data, setData] = useState<HealthData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchHealth = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/health")
      const json = await res.json()
      setData(json)
      setError(null)
    } catch (e) {
      setError("Failed to fetch health data")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const id = setTimeout(() => fetchHealth(), 0)
    const interval = setInterval(fetchHealth, 30000)
    return () => {
        clearInterval(interval)
        clearTimeout(id)
    }
  }, [])

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="flex items-center justify-center h-64 text-red-500">
        <AlertTriangle className="w-6 h-6 ml-2" />
        {error || "No data"}
      </div>
    )
  }

  const metrics = data.metrics && typeof data.metrics === "object" && "products" in data.metrics
    ? (data.metrics as HealthData["metrics"])
    : { products: 0, orders: 0, users: 0, revenue: 0 }

  const statusIcon = data.healthy ? (
    <CheckCircle2 className="w-5 h-5 text-green-500" />
  ) : (
    <AlertTriangle className="w-5 h-5 text-red-500" />
  )

  const formatUptime = (seconds: number) => {
    const d = Math.floor(seconds / 86400)
    const h = Math.floor((seconds % 86400) / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    return `${d}d ${h}h ${m}m`
  }

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Activity className="w-6 h-6" />
          <h2 className="text-2xl font-bold">پایش سیستمی</h2>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant={data.healthy ? "default" : "destructive"}>
            {data.healthy ? "سالم" : "کاهش یافته"}
          </Badge>
          <span className="text-sm text-muted-foreground">
            v{data.version} · {data.environment}
          </span>
          <button
            onClick={fetchHealth}
            className="p-2 rounded-md hover:bg-accent transition-colors"
            title="بازخوانی"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* System Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Uptime</CardTitle>
            <Server className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatUptime(data.uptime)}</div>
            <p className="text-xs text-muted-foreground">{data.system.node} · {data.system.platform}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">CPU Cores</CardTitle>
            <Cpu className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.system.cpus}</div>
            <p className="text-xs text-muted-foreground">Load: {(data.system.loadAvg ?? []).map(l => l.toFixed(2)).join(", ")}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Memory</CardTitle>
            <HardDrive className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.system.memory?.usagePercent ?? "0.0"}%</div>
            <p className="text-xs text-muted-foreground">
              {((data.system.memory?.free ?? 0) / 1024 / 1024 / 1024).toFixed(1)}G free /{" "}
              {((data.system.memory?.total ?? 0) / 1024 / 1024 / 1024).toFixed(1)}G total
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Status</CardTitle>
            {statusIcon}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold capitalize">{data.status}</div>
            <p className="text-xs text-muted-foreground">{new Date(data.timestamp).toLocaleString()}</p>
          </CardContent>
        </Card>
      </div>

      {/* Dependencies */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Dependencies</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { name: "Database", key: "database", icon: Database },
              { name: "Supabase", key: "supabase", icon: Server },
              { name: "Storage", key: "storage", icon: HardDrive },
            ].map(({ name, key, icon: Icon }) => {
              const dep = data[key as keyof HealthData] as any
              const healthy = dep?.status === "healthy"
              return (
                <div key={key} className="flex items-center gap-3 p-3 rounded-lg border">
                  <Icon className={`w-5 h-5 ${healthy ? "text-green-500" : "text-red-500"}`} />
                  <div className="flex-1">
                    <div className="font-medium">{name}</div>
                    <div className="text-sm text-muted-foreground">
                      {healthy ? `OK (${dep.latencyMs}ms)` : dep?.status || "Unknown"}
                    </div>
                  </div>
                  <Badge variant={healthy ? "default" : "destructive"}>
                    {healthy ? "Online" : "Offline"}
                  </Badge>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Business Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Business Metrics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Products", value: metrics.products, icon: Package },
              { label: "Orders", value: metrics.orders, icon: ShoppingCart },
              { label: "Users", value: metrics.users, icon: Users },
              { label: "Revenue", value: Number(metrics.revenue ?? 0).toLocaleString(), icon: DollarSign },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="flex items-center gap-3 p-3 rounded-lg border">
                <Icon className="w-5 h-5 text-muted-foreground" />
                <div>
                  <div className="text-sm text-muted-foreground">{label}</div>
                  <div className="text-xl font-bold">{(value ?? 0).toLocaleString()}</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
