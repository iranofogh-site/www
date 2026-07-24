import { Metadata } from "next"
import { BlogClient } from "./blog-client"

export const metadata: Metadata = {
  title: "وبلاگ | ایران افق",
  description: "مجموعه مقالات و راهنماهای تخصصی در زمینه پروژکتور، دوربین مداربسته، برق خورشیدی و قطعات کامپیوتر.",
  alternates: {
    canonical: "https://iranofogh.site/blog",
  },
}

export default function BlogPage() {
  return <BlogClient />
}
