import { Metadata } from "next"
import { ContactClient } from "./contact-client"

export const metadata: Metadata = {
  title: "تماس با ما | ایران افق",
  description:
    "راه‌های ارتباطی با ایران افق — تلفن، ایمیل، آدرس و فرم تماس. پاسخگوی سوالات شما هستیم.",
  alternates: {
    canonical: "https://iranofogh.site/contact",
  },
}

export default function ContactPage() {
  return <ContactClient />
}
