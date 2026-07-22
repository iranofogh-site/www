import { Metadata } from "next"
import { BlogClient } from "./blog-client"

export const metadata: Metadata = {
  title: "وبلاگ | ایران افق",
  description: "مجموعه مقالات تخصصی ایران افق در زمینه ویدئو پروژکتور، دوربین مداربسته، دوربین نظارتی اماکن ورزشی، برق خورشیدی و قطعات کامپیوتر.",
  alternates: {
    canonical: "https://iranofogh.site/blog",
  },
}

export default function BlogPage() {
  return <BlogClient />
}
