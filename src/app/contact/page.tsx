"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Icon } from "@/components/icon"
import { toast } from "sonner"
import { ContactPageSchema } from "@/components/seo/structured-data"

export default function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [settings, setSettings] = useState({
    contactAddress: "",
    contactPhone: "",
    contactEmail: "",
    workingHours: "",
  })

  useEffect(() => {
    fetch("/api/site-settings")
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) {
          setSettings({
            contactAddress: d.settings.contactAddress || "",
            contactPhone: d.settings.contactPhone || "",
            contactEmail: d.settings.contactEmail || "",
            workingHours: d.settings.workingHours || "",
          })
        }
      })
      .catch(() => {})
  }, [])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)

    const formData = new FormData(e.currentTarget)
    const data = {
      name: formData.get("name") as string,
      email: formData.get("email") as string,
      phone: formData.get("phone") as string,
      subject: formData.get("subject") as string,
      message: formData.get("message") as string,
    }

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (response.ok) {
        toast.success(result.message || "پیام شما با موفقیت ارسال شد")
        e.currentTarget.reset()
      } else {
        toast.error(result.error || "خطا در ارسال پیام")
      }
    } catch {
      toast.error("خطا در ارتباط با سرور")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <ContactPageSchema />
      <h1 className="text-3xl font-bold mb-6">تماس با ما</h1>
      
      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-xl font-semibold mb-4">اطلاعات تماس</h2>
          <div className="grid grid-cols-1 gap-3">
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Icon name="MapPin" size={20} />
              </span>
              <div className="min-w-0 text-right">
                <p className="text-xs font-medium text-slate-500">آدرس</p>
                <p className="truncate text-sm text-slate-800">{settings.contactAddress || "—"}</p>
              </div>
            </div>

            <a
              href={settings.contactPhone ? `tel:${settings.contactPhone.replace(/[^+\d]/g, "")}` : "#"}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-right shadow-sm transition-colors hover:border-primary hover:bg-primary/5"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Icon name="Phone" size={20} />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">شماره تماس</p>
                <p className="text-sm text-slate-800" dir="ltr">{settings.contactPhone || "—"}</p>
              </div>
            </a>

            <a
              href={settings.contactEmail ? `mailto:${settings.contactEmail}` : "#"}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-right shadow-sm transition-colors hover:border-primary hover:bg-primary/5"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Icon name="Mail" size={20} />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">ایمیل</p>
                <p className="truncate text-sm text-slate-800" dir="ltr">{settings.contactEmail || "—"}</p>
              </div>
            </a>

            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Icon name="Clock" size={20} />
              </span>
              <div className="min-w-0 text-right">
                <p className="text-xs font-medium text-slate-500">ساعات کاری</p>
                <p className="text-sm text-slate-800">{settings.workingHours || "—"}</p>
              </div>
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-4">فرم تماس</h2>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <Label htmlFor="name">نام و نام خانوادگی</Label>
              <Input id="name" name="name" placeholder="نام خود را وارد کنید" required />
            </div>
            <div>
              <Label htmlFor="email">ایمیل</Label>
              <Input id="email" name="email" type="email" placeholder="example@email.com" required />
            </div>
            <div>
              <Label htmlFor="phone">شماره تماس</Label>
              <Input id="phone" name="phone" placeholder="۰۹۱۲۳۴۵۶۷۸۹" dir="ltr" className="text-right" />
            </div>
            <div>
              <Label htmlFor="subject">موضوع</Label>
              <Input id="subject" name="subject" placeholder="موضوع پیام (اختیاری)" />
            </div>
            <div>
              <Label htmlFor="message">پیام</Label>
              <Textarea id="message" name="message" placeholder="پیام خود را وارد کنید..." rows={4} required />
            </div>
            <Button type="submit" className="w-full fx-btn-perspective" disabled={isSubmitting}>
              {isSubmitting ? "در حال ارسال..." : "ارسال پیام"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}