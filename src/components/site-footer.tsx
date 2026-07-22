"use client"

import * as React from "react"
import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Store, Sparkles } from "lucide-react"
import { toPersianDigits } from "@/lib/utils"
import { companyInfo, categories } from "@/data/site-data"
import Link from "next/link"
import { Icon } from "@/components/icon"

const requestedPhones = ["۰۲۱-۹۱۳۰۰۸۵۸", "۰۲۶-۹۱۳۰۰۸۵۸"]
const requestedMobile = "۰۹۹۱۲۹۴۲۱۱۷"
const requestedMobile2 = "۰۹۱۲۷۶۴۱۹۷۴"
const requestedMail = "ad@iranofogh.site"
const requestedAddr = "البرز کرج 45 متری گلشهر کوکب غربی ساختمان متین"
const requestedHours = "شنبه تا پنجشنبه ۹ صبح تا ۱۸"

export function SiteFooter() {
  const year = toPersianDigits(String(new Date().getFullYear() - 621))

  const [info, setInfo] = useState({
    name: companyInfo.name,
    nameEn: companyInfo.nameEn,
    slogan: companyInfo.slogan,
    description: companyInfo.description,
    phones: requestedPhones,
    mobile: requestedMobile,
    mobile2: requestedMobile2,
    email: requestedMail,
    address: requestedAddr,
    workingHours: requestedHours,
    social: {
      instagram: companyInfo.social.instagram,
      telegram: companyInfo.social.telegram,
      whatsapp: companyInfo.social.whatsapp,
      aparat: companyInfo.social.aparat,
      rubika: companyInfo.social.rubika,
      bale: companyInfo.social.bale,
      facebook: companyInfo.social.facebook,
      x: companyInfo.social.x,
      youtube: companyInfo.social.youtube,
      linkedin: companyInfo.social.linkedin,
    },
  })

  useEffect(() => {
    fetch("/api/site-settings")
      .then((r) => r.json())
      .then((d) => {
        const s = d.settings
        if (!s) return
        setInfo({
          name: s.siteTitle || companyInfo.name,
          nameEn: s.siteNameEn || companyInfo.nameEn,
          slogan: s.siteSlogan || companyInfo.slogan,
          description: s.siteDescription || companyInfo.description,
          phones: [s.contactPhone, s.contactPhone2].filter(Boolean).length
            ? [s.contactPhone, s.contactPhone2].filter(Boolean)
            : requestedPhones,
          mobile: s.contactMobile || requestedMobile,
          mobile2: s.contactMobile2 || requestedMobile2,
          email: s.contactEmail || requestedMail,
          address: s.contactAddress || requestedAddr,
          workingHours: s.workingHours || requestedHours,
          social: {
            instagram: s.socialInstagram || companyInfo.social.instagram,
            telegram: s.socialTelegram || companyInfo.social.telegram,
            whatsapp: s.socialWhatsapp || companyInfo.social.whatsapp,
            aparat: s.socialAparat || companyInfo.social.aparat,
            rubika: s.socialRubika || companyInfo.social.rubika,
            bale: s.socialBale || companyInfo.social.bale,
            facebook: s.socialFacebook || companyInfo.social.facebook,
            x: s.socialX || companyInfo.social.x,
            youtube: s.socialYoutube || companyInfo.social.youtube,
            linkedin: s.socialLinkedin || companyInfo.social.linkedin,
          },
        })
      })
      // eslint-disable-next-line @typescript-eslint/no-empty-function
      .catch(() => {})
  }, [])

  const contactRows = [
    ...info.phones.map((phone: string, idx: number) => ({
      icon: "Phone",
      label: idx === 0 ? "تلفن ثابت" : "تلفن دوم",
      value: phone,
      dir: "ltr" as const,
      href: `tel:${phone.replace(/[^\d]/g, "")}`,
    })),
    { icon: "Phone", label: "موبایل", value: info.mobile, dir: "ltr" as const, href: `tel:${info.mobile}` },
    ...(info.mobile2
      ? [{ icon: "Phone", label: "موبایل دوم", value: info.mobile2, dir: "ltr" as const, href: `tel:${info.mobile2.replace(/[^\d]/g, "")}` }]
      : []),
    { icon: "Mail", label: "ایمیل", value: info.email, dir: "ltr" as const, href: `mailto:${info.email}` },
    { icon: "MapPin", label: "آدرس", value: info.address, dir: "rtl" as const },
    { icon: "Clock", label: "ساعات کاری", value: info.workingHours, dir: "rtl" as const },
  ]

  const socialLinks = [
    { label: "اینستاگرام", icon: "Instagram", href: `https://instagram.com/${info.social.instagram.replace(/^@/, "")}` },
    { label: "فیسبوک", icon: "Facebook", href: `https://facebook.com/${info.social.facebook.replace(/^@/, "")}` },
    { label: "ایکس (توییتر)", icon: "Twitter", href: `https://x.com/${info.social.x.replace(/^@/, "")}` },
    { label: "یوتیوب", icon: "Youtube", href: `https://youtube.com/${info.social.youtube.replace(/^@/, "")}` },
    { label: "لینکدین", icon: "Linkedin", href: `https://linkedin.com/in/${info.social.linkedin.replace(/^@/, "")}` },
    { label: "تلگرام", icon: "Send", href: `https://t.me/${info.social.telegram.replace(/^@/, "")}` },
    { label: "واتس‌اپ", icon: "MessageCircle", href: `https://wa.me/${info.social.whatsapp}` },
    { label: "آپارات", icon: "Film", href: `https://aparat.com/${info.social.aparat}` },
    { label: "روبیکا", icon: "MessagesSquare", href: `https://rubika.ir/${info.social.rubika.replace(/^@/, "")}` },
    { label: "بله", icon: "MessageSquare", href: `https://bale.ai/${info.social.bale.replace(/^@/, "")}` },
  ]

  return (
     <footer id="footer" className="mt-auto w-full bg-slate-900 text-slate-300">
       <div className="h-1 w-full bg-gradient-to-l from-violet-600 via-purple-500 to-violet-700" />
       <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
         <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex flex-col gap-3"
          >
            <h3 className="text-sm font-bold text-white">تماس با ما</h3>
             <ul className="flex flex-col gap-2">
                {contactRows.map((row, i) => (
                 <li key={`${row.label}-${i}`} className="flex items-center gap-2.5 text-xs">
                   <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-violet-500/15 text-violet-400">
                     <Icon name={row.icon} size={12} />
                   </span>
                   <span className="flex min-w-0 flex-col gap-0.5">
                     <span className="text-[10px] text-slate-500">{row.label}</span>
  {(row as any).href ? (
                         <a href={(row as any).href} dir={row.dir} title={row.label} className="break-words font-medium text-slate-200 transition-colors hover:text-violet-400">
                          {toPersianDigits(row.value)}
                        </a>
                      ) : (
                       <span dir={row.dir} className="break-words font-medium leading-5 text-slate-200">
                         {toPersianDigits(row.value)}
                       </span>
                     )}
                   </span>
                 </li>
               ))}
             </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col gap-4"
          >
             <div className="flex items-center gap-2">
               <div className="flex size-10 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-lg">
                 <Store size={18} />
               </div>
               <div className="flex flex-col">
                 <span className="text-base font-extrabold text-white">{info.name}</span>
                 <span className="text-[10px] text-slate-400">{info.nameEn} — {info.slogan}</span>
               </div>
             </div>
             <p className="text-xs leading-5 text-slate-400 line-clamp-3">{info.description}</p>
             <div className="mt-1 flex items-center gap-2.5">
               {socialLinks.map((s) => (
                 <a
                   key={s.label}
                   href={s.href}
                   target="_blank"
                   rel="noopener noreferrer"
                   title={s.label}
                   aria-label={s.label}
                   className="flex size-9 items-center justify-center rounded-lg bg-violet-500/10 text-violet-300 transition-colors hover:bg-violet-500 hover:text-white"
                 >
                   <Icon name={s.icon} size={18} />
                 </a>
               ))}
             </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="flex flex-col gap-3"
          >
            <h3 className="text-sm font-bold text-white">دسترسی سریع</h3>
             <ul className="flex flex-col gap-1.5">
               {categories.map((cat) => (
                 <li key={cat.id}>
                    <Link
                      href={`/products?category=${cat.id}`}
                      title={`محصولات دسته ${cat.name}`}
                      className="flex items-center gap-2 text-xs text-slate-400 transition-colors hover:text-violet-400"
                    >
                     <span className="size-1.5 rounded-full bg-violet-500/60" />
                     {cat.name}
                   </Link>
                 </li>
               ))}
             </ul>
          </motion.div>
        </div>

          <div className="border-t border-white/10 pt-3 mt-4">
            <div className="flex flex-col items-center justify-center text-[10px] text-slate-400">
              <span className="flex items-center gap-1">
                <Sparkles size={10} className="text-amber-400" />
                © {year} {info.name}
              </span>
            </div>
          </div>
       </div>
    </footer>
  )
}
