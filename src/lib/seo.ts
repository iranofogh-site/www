import type { Metadata } from "next"

const SITE_URL = "https://iranofogh.site"
const SITE_NAME = "ایران افق | Iran Ofogh"
const SITE_DESCRIPTION =
  "فروشگاه تخصصی ایران افق | فروش ویدئو پروژکتور اپسون و اپتوما، دوربین مداربسته داهوا و هایک ویژن، برق خورشیدی، قطعات کامپیوتر با گارانتی معتبر، نصب حرفه‌ای و ارسال سریع به سراسر کشور"

interface SeoPageParams {
  title: string
  description: string
  slug?: string
  image?: string
  keywords?: string[]
  noindex?: boolean
  publishedTime?: string
  author?: string
  type?: "website" | "article" | "product"
  locale?: string
}

export function generatePageMetadata({
  title,
  description,
  slug = "",
  image = "/images/hero-projector.png",
  keywords = [],
  noindex = false,
  publishedTime,
  author,
  type = "website",
  locale = "fa_IR",
}: SeoPageParams): Metadata {
  const url = slug ? `${SITE_URL}/${slug}` : SITE_URL
  const fullTitle = `${title} | ${SITE_NAME}`

  const allKeywords = [
    "ایران افق", "Iran Ofogh",
    ...keywords,
  ]

  return {
    title: fullTitle,
    description,
    keywords: allKeywords,
    metadataBase: new URL(SITE_URL),
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: SITE_NAME,
      type: type === "article" ? "article" : "website",
      locale,
      ...(publishedTime && type === "article" ? { publishedTime } : {}),
      ...(author ? { authors: [author] } : {}),
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: "@iranofogh",
      creator: "@iranofogh",
      title: fullTitle,
      description,
      images: [image.startsWith("http") ? image : `${SITE_URL}${image}`],
    },
    robots: {
      index: !noindex,
      follow: !noindex,
      googleBot: {
        index: !noindex,
        follow: !noindex,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  }
}

export function generateProductMetadata(product: {
  name: string
  shortDesc: string
  image?: string
  slug: string
  category?: string
  brand?: string
  price?: number
  oldPrice?: number
  saleEndsAt?: string
  stock?: number
}): Metadata {
  const fullTitle = `${product.name} | ${SITE_NAME}`
  const url = `${SITE_URL}/products/${product.slug}`
  const image = product.image
    ? product.image.startsWith("http")
      ? product.image
      : `${SITE_URL}${product.image}`
    : `${SITE_URL}/images/hero-projector.png`
  return {
    title: fullTitle,
    description: product.shortDesc || `خرید ${product.name} با بهترین قیمت و گارانتی معتبر از ایران افق`,
    metadataBase: new URL(SITE_URL),
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: fullTitle,
      description: product.shortDesc,
      url,
      siteName: SITE_NAME,
      type: "website",
      locale: "fa_IR",
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: product.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: "@iranofogh",
      creator: "@iranofogh",
      title: fullTitle,
      description: product.shortDesc,
      images: [image],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    other: {
      "product:brand": product.brand || SITE_NAME,
      "product:category": product.category || "",
      "product:price": product.price?.toString() || "",
      "product:availability": (product.stock ?? 0) > 0 ? "in stock" : "out of stock",
      ...(product.oldPrice && product.oldPrice > (product.price ?? 0)
        ? { "product:price:validuntil": product.saleEndsAt || new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString() }
        : {}),
    },
  }
}

export function generateBlogMetadata(article: {
  title: string
  excerpt?: string
  image?: string
  slug: string
  publishedAt?: string
  updatedAt?: string
  author?: string
  category?: string
  readTime?: string
}): Metadata {
  return generatePageMetadata({
    title: article.title,
    description:
      article.excerpt || `مطالعه مقاله ${article.title} در وبلاگ ایران افق`,
    slug: `blog/${article.slug}`,
    image: article.image,
    type: "article",
    publishedTime: article.publishedAt,
    author: article.author || SITE_NAME,
    keywords: [article.category || "", "وبلاگ", "مقاله", article.readTime ? `${article.readTime} دقیقه مطالعه` : ""].filter(Boolean),
  })
}

export function generateCategoryMetadata(category: {
  name: string
  description?: string
  slug: string
}): Metadata {
  return generatePageMetadata({
    title: category.name,
    description:
      category.description || `مشاهده و خرید محصولات دسته ${category.name} از ایران افق`,
    slug: `category/${category.slug}`,
    keywords: [category.name, "خرید", "فروشگاه"],
  })
}

export function generateServicesMetadata(): Metadata {
  return generatePageMetadata({
    title: "خدمات",
    description:
      "خدمات تخصصی ایران افق شامل نصب و راه‌اندازی پروژکتور، دوربین مداربسته، برق خورشیدی و مشاوره رایگان در سراسر کشور.",
    slug: "services",
    keywords: [
      "نصب پروژکتور",
      "نصب دوربین مداربسته",
      "مشاوره برق خورشیدی",
      "خدمات ایران افق",
    ],
  })
}

export function generateContactMetadata(): Metadata {
  return generatePageMetadata({
    title: "تماس با ما",
    description:
      "راه‌های ارتباطی با ایران افق — تلفن، ایمیل، آدرس و فرم تماس. پاسخگوی سوالات شما هستیم.",
    slug: "contact",
    keywords: ["تماس با ایران افق", "شماره تماس", "آدرس فروشگاه", "پشتیبانی"],
  })
}

export function generateAboutMetadata(): Metadata {
  return generatePageMetadata({
    title: "درباره ما",
    description:
      "معرفی فروشگاه تخصصی ایران افق — بیش از ۱۵ سال تجربه در فروش ویدئو پروژکتور، دوربین مداربسته، برق خورشیدی و قطعات کامپیوتر",
    slug: "about",
    keywords: [
      "درباره ایران افق",
      "فروشگاه تخصصی",
      "تیم ایران افق",
    ],
  })
}

export { SITE_URL, SITE_NAME, SITE_DESCRIPTION }
