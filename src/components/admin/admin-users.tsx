"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Users, Ban, CheckCircle, Search, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Card,
  CardContent,
} from "@/components/ui/card"
import { toPersianDigits } from "@/lib/utils"

interface Address {
  isBanned?: boolean
  label?: string
  city?: string
  address?: string
  isDefault?: boolean
}

interface NotificationPrefs {
  email?: boolean
  sms?: boolean
  push?: boolean
  [key: string]: boolean | undefined
}

interface AdminUser {
  id: string
  name: string
  family: string
  phone: string
  email: string
  addresses: Address[]
  notificationPrefs: NotificationPrefs
  savedSearches: string[]
  createdAt: string
  updatedAt: string
}

export function AdminUsers() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/users")
      if (res.ok) {
        const data = await res.json()
        setUsers(data.users || [])
      } else {
        toast.error("خطا در دریافت لیست کاربران")
      }
    } catch {
      toast.error("خطا در ارتباط با سرور")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const id = setTimeout(() => fetchUsers(), 0)
    return () => clearTimeout(id)
  }, [])

  const filtered = users.filter((u) =>
    (u.name || u.family || u.phone).includes(search) || u.phone.includes(search) || (u.email || "").includes(search),
  )

  const toggleBan = async (id: string) => {
    const target = users.find((u) => u.id === id)
    if (!target) return
    const newStatus = target.addresses?.some((a: Address) => a.isBanned) ? false : true
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action: "ban", banned: newStatus }),
      })
      if (res.ok) {
        toast.success(newStatus ? "کاربر مسدود شد" : "مسدودیت کاربر لغو شد")
        fetchUsers()
      } else {
        toast.error("خطا در به‌روزرسانی")
      }
    } catch {
      toast.error("خطا در ارتباط با سرور")
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <Users size={16} className="text-violet-600" />
          کاربران
          {!loading && (
            <span className="text-xs font-normal text-slate-400">
              ({toPersianDigits(users.length)} کاربر)
            </span>
          )}
        </h2>
        <div className="relative w-64">
          <Search size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="جستجوی کاربر..." className="pr-8 h-9 text-sm" />
        </div>
      </div>

      <Card className="overflow-hidden border-slate-200 shadow-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50/80">
                <TableHead>نام</TableHead>
                <TableHead>تلفن</TableHead>
                <TableHead className="hidden md:table-cell">ایمیل</TableHead>
                <TableHead className="text-center hidden sm:table-cell">آدرس‌ها</TableHead>
                <TableHead className="text-center hidden lg:table-cell">جستجوهای ذخیره</TableHead>
                <TableHead className="text-center">وضعیت</TableHead>
                <TableHead className="text-center">عملیات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={7} className="py-6 text-center">
                      <Loader2 className="mx-auto size-4 animate-spin text-slate-300" />
                    </TableCell>
                  </TableRow>
                ))
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-8 text-center text-sm text-slate-500">
                    کاربری یافت نشد.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((u) => {
                  const isBanned = (u.addresses || []).some((a: Address) => a.isBanned)
                  return (
                    <TableRow key={u.id} className="text-sm">
                      <TableCell className="font-medium text-slate-800">
                        {u.name || u.family || "—"}
                      </TableCell>
                      <TableCell dir="ltr" className="text-slate-600">{u.phone}</TableCell>
                      <TableCell className="hidden md:table-cell text-slate-500">{u.email || "—"}</TableCell>
                      <TableCell className="text-center hidden sm:table-cell">{toPersianDigits((u.addresses || []).length)}</TableCell>
                      <TableCell className="text-center hidden lg:table-cell">{toPersianDigits((u.savedSearches || []).length)}</TableCell>
                      <TableCell className="text-center">
                        <Badge variant={isBanned ? "destructive" : "outline"} className="text-[10px]">
                          {isBanned ? "مسدود" : "فعال"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Button
                          variant="ghost"
                          size="icon"
                          className={`size-8 ${isBanned ? "text-violet-600 hover:text-violet-700" : "text-slate-500 hover:text-rose-600"}`}
                          onClick={() => toggleBan(u.id)}
                        >
                          {isBanned ? <CheckCircle size={14} /> : <Ban size={14} />}
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

