"use client"

import AdminPages from "@/components/admin/admin-pages"
import { AdminMedia } from "@/components/admin/admin-media"
import { AdminDownloads } from "@/components/admin/admin-downloads"
import { AdminNewsletter } from "@/components/admin/admin-newsletter"

export function AdminContent() {
  return (
    <div className="space-y-4">
      <AdminPages />
      <div className="grid gap-4 md:grid-cols-2">
        <AdminMedia />
        <AdminDownloads />
      </div>
      <AdminNewsletter />
    </div>
  )
}
