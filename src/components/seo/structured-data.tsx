export function OrganizationSchema() {
  const data = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "ایران افق | Iran Ofogh",
    alternateName: "Iran Ofogh",
    url: "https://iranofogh.site",
    logo: "https://iranofogh.site/logo.svg",
    image: "https://iranofogh.site/logo.svg",
    description: "فروشگاه تخصصی ویدئو پروژکتور، دوربین مداربسته، برق خورشیدی و قطعات کامپیوتر",
    foundingDate: "1388",
    founders: [
      {
        "@type": "Person",
        name: "تیم مدیریت ایران افق | Iran Ofogh",
      },
    ],
    address: {
      "@type": "PostalAddress",
      streetAddress: "گلشهر، بلوار جمهوری",
      addressLocality: "کرج",
      addressRegion: "البرز",
      postalCode: "3146718411",
      addressCountry: "IR",
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: "+98-26-91300858",
        contactType: "sales",
        availableLanguage: ["Persian", "English"],
        areaServed: "IR",
      },
      {
        "@type": "ContactPoint",
        telephone: "+98-21-91300858",
        contactType: "customer service",
        availableLanguage: ["Persian"],
        areaServed: "IR",
      },
    ],
    sameAs: ["https://iranofogh.site"],
    areaServed: { "@type": "Country", name: "Iran" },
    knowsAbout: [
      "ویدئو پروژکتور",
      "دوربین مداربسته",
      "سیستم‌های امنیتی",
      "برق خورشیدی",
      "پنل خورشیدی",
      "اینورتر",
      "قطعات کامپیوتر",
      "مانیتور",
      "پردازنده",
      "مادربرد",
      "نصب دوربین",
      "مشاوره فنی",
      "تعمیرات تخصصی",
    ],
    makesOffer: [
      { "@type": "Offer", itemOffered: { "@type": "Product", name: "ویدئو پروژکتور", category: "الکترونیک" } },
      { "@type": "Offer", itemOffered: { "@type": "Product", name: "دوربین مداربسته", category: "امنیت" } },
      { "@type": "Offer", itemOffered: { "@type": "Product", name: "سیستم برق خورشیدی", category: "انرژی تجدیدپذیر" } },
      { "@type": "Offer", itemOffered: { "@type": "Product", name: "قطعات کامپیوتر", category: "کامپیوتر" } },
    ],
  }

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
}

export function FaqSchema() {
  const faqs = [
    {
      id: "f1",
      question: "گارانتی محصولات ایران افق | Iran Ofogh چگونه است؟",
      answer:
        "تمامی محصولات ایران افق | Iran Ofogh دارای گارانتی اصالت و سلامت کالا هستند. پروژکتورهای اپسون و اپتوما ۲۴ ماه، دوربین‌های داهوا ۱۸ ماه، پنل‌های خورشیدی ۲۵ سال و قطعات کامپیوتر طبق گارانتی برند ارائه می‌شود.",
    },
    {
      id: "f7",
      question: "آیا نصب و راه‌اندازی انجام می‌دهید؟",
      answer:
         "بله، تیم فنی ایران افق | Iran Ofogh خدمات نصب و راه‌اندازی ویدئو پروژکتور، سیستم‌های مداربسته و کیت‌های برق خورشیدی را در سراسر کشور ارائه می‌دهد. برای کیت‌های خورشیدی نصب مشاوره رایگان ارائه می‌شود.",
    },
    {
      id: "f2",
      question: "روش‌های ارسال چیست؟",
      answer:
        "ارسال با تیپاکس، پست معتبر و باربری در سراسر کشور انجام می‌شود. برای سفارش‌های بالای ۱۰ میلیون تومان در تهران ارسال رایگان است. زمان تحویل ۱ تا ۵ روز کاری بسته به منطقه.",
    },
    {
      id: "f3",
      question: "امکان پرداخت اقساطی وجود دارد؟",
      answer:
        "بله، برای سفارش‌های سازمانی و خرید عمده امکان پرداخت اقساطی از طریق خرید دولتی، چک ضمانت و تهاتر با نمایش گواهی تجاری امکان‌پذیر است. با واحد مالی تماس بگیرید.",
    },
    {
      id: "f5",
      question: "نحوه ثبت سفارش چگونه است؟",
      answer:
        "سفارش از طریق سایت (سبد خرید)، تماس تلفنی (۰۲۱-۹۱۳۰۰۸۵۸ و ۰۲۶-۹۱۳۰۰۸۵۸) یا واتساپ قابل ثبت است. پس از ثبت سفارش، کارشناسان ما برای تأیید نهایی با شما تماس می‌گیرند.",
    },
    {
      id: "f4",
      question: "بازگشت کالا امکان‌پذیر است؟",
      answer:
        "طبق قوانین حفاظت از مصرف‌کننده، اگر کالا با مشکل یا نقص تولید باشد، تا ۷ روز می‌توانید کالا را تعویض یا بازپس بدهید. کالا باید در بسته‌بندی اولیه و بدون آسیب باشد.",
    },
    {
      id: "f6",
      question: "تفاوت ویدئو پروژکتور اپسون و اپتوما چیست؟",
      answer:
        "پروژکتورهای اپسون برای استفاده حرفه‌ای و تجاری با دوام بالا مناسب هستند. اپتوما کیفیت تصویری مشابه با قیمت مناسب‌تر ارائه می‌دهد. مشاوران ما بر اساس نیاز شما بهترین گزینه را پیشنهاد می‌دهند.",
    },
    {
      id: "f8",
      question: "چگونه کیت برق خورشیدی انتخاب کنم؟",
      answer:
        "برای انتخاب کیت برق خورشیدی باید مصرف روزانه برق، تعداد دستگاه‌ها و پنل متناسب با منطقه جغرافیایی در نظر بگیرید. مشاوران تخصصی ما با بررسی محل نصب، پیشنهاد دقیق ارائه می‌دهند.",
    },
  ]

  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    name: "سوالات متداول ایران افق | Iran Ofogh",
    description: "پاسخ پرتکرارترین پرسش‌های مشتریان درباره گارانتی، نصب، ارسال، پرداخت و محصولات",
    url: "https://iranofogh.site/#faq",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  )
}

export function BreadcrumbListSchema({
  items,
}: {
  items: { name: string; href?: string }[]
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      ...(item.href ? { item: `https://iranofogh.site${item.href}` } : {}),
    })),
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  )
}

export function AboutPageSchema() {
  const data = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "درباره ایران افق | Iran Ofogh",
    description:
      "معرفی فروشگاه تخصصی ایران افق | Iran Ofogh — ارائه‌دهنده ویدئو پروژکتور، دوربین مداربسته، برق خورشیدی و قطعات کامپیوتر با بیش از ۱۵ سال تجربه.",
    url: "https://iranofogh.site#about",
    isPartOf: {
      "@type": "WebSite",
      name: "ایران افق | Iran Ofogh",
      url: "https://iranofogh.site",
    },
    about: {
      "@type": "Organization",
        name: "ایران افق | Iran Ofogh",
      foundingDate: "1388",
      areaServed: "Iran",
      knowsAbout: [
        "ویدئو پروژکتور",
        "دوربین مداربسته",
        "برق خورشیدی",
        "قطعات کامپیوتر",
      ],
    },
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  )
}

export function ProductSchema({ product }: { product: any }) {
  const name = product.name || "محصول"
  const description = product.shortDesc || product.description || `${name} — فروشگاه ایران افق | Iran Ofogh`
  const image = product.image
    ? product.image.startsWith("http")
      ? product.image
      : `https://iranofogh.site${product.image}`
    : undefined
  const category = product.category || product.categoryId || product.googleProductType
  const hasDiscount = typeof product.oldPrice === "number" && product.oldPrice > product.price
  const data: any = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description,
    ...(image ? { image } : {}),
    sku: product.id,
    mpn: product.mpn || product.id,
    brand: product.brand
      ? { "@type": "Brand", name: product.brand }
      : undefined,
    category,
    offers: {
      "@type": "Offer",
      url: `https://iranofogh.site/products/${product.slug}`,
      priceCurrency: "IRR",
      price: product.price,
      availability:
        (product.stock ?? 0) > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: "ایران افق | Iran Ofogh" },
      ...(hasDiscount
        ? {
            priceValidUntil: product.saleEndsAt || new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString(),
          }
        : {}),
    },
    hasMerchantReturnPolicy: {
      "@type": "MerchantReturnPolicy",
      applicableCountry: "IR",
      returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
      merchantReturnDays: 7,
      returnMethod: "https://schema.org/ReturnByMail",
      returnFees: "https://schema.org/FreeReturn",
    },
    shippingDetails: {
      "@type": "OfferShippingDetails",
      deliveryTime: {
        "@type": "ShippingDeliveryTime",
        handlingTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 2, unitCode: "DAY" },
        transitTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 5, unitCode: "DAY" },
      },
      shippingDestination: { "@type": "DefinedRegion", addressCountry: "IR" },
    },
    aggregateRating: product.rating
      ? {
          "@type": "AggregateRating",
          ratingValue: product.rating,
          reviewCount: product.reviewCount ?? 0,
          bestRating: 5,
          worstRating: 1,
        }
      : undefined,
    review: product.reviews?.length
      ? product.reviews.map((r: any) => ({
          "@type": "Review",
          reviewRating: {
            "@type": "Rating",
            ratingValue: r.rating || 5,
            bestRating: 5,
          },
          author: { "@type": "Person", name: r.author || (r.customerName || "کاربر") },
          reviewBody: r.comment || r.body,
          datePublished: r.createdAt,
        }))
      : undefined,
  }

  if (category) {
    data.category = [
      ...(Array.isArray(product.category) ? product.category : [product.category].filter(Boolean)),
      {
        "@type": "CategoryCode",
        inCodeSet: "https://www.google.com/basepages/producttype/taxonomy-with-ids.en-US.txt",
        codeValue: product.googleProductType || product.categoryId || product.category,
      },
    ]
  }

  if (product.variants?.length) {
    if (product.variants.length <= 1) {
      data["@type"] = "Product"
      data.offers = {
        "@type": "Offer",
        url: `https://iranofogh.site/products/${product.slug}`,
        priceCurrency: "IRR",
        price: (product.variants[0].price ?? product.price),
        availability:
          (product.variants[0].stock ?? product.stock ?? 0) > 0
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
        itemCondition: "https://schema.org/NewCondition",
        seller: { "@type": "Organization", name: "ایران افق | Iran Ofogh" },
      }
    } else {
      data["@type"] = "ProductGroup"
      data.hasVariant = product.variants.map((v: any) => {
        const variantImage = v.image
          ? v.image.startsWith("http")
            ? v.image
            : `https://iranofogh.site${v.image}`
          : image
        return {
          "@type": "Product",
          name: v.name || product.name,
          sku: v.sku || v.id,
          image: variantImage,
          offers: {
            "@type": "Offer",
            url: `https://iranofogh.site/products/${product.slug}`,
            priceCurrency: "IRR",
            price: v.price ?? product.price,
            availability:
              (v.stock ?? product.stock ?? 0) > 0
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
            itemCondition: "https://schema.org/NewCondition",
            seller: { "@type": "Organization", name: "ایران افق | Iran Ofogh" },
          },
        }
      })
      delete data.offers
    }
  }

  const attributes = [
    product.brand ? { "@type": "PropertyValue", name: "برند", value: product.brand } : null,
    product.category ? { "@type": "PropertyValue", name: "دسته اصلی", value: product.category } : null,
    product.subCategory ? { "@type": "PropertyValue", name: "زیردسته", value: product.subCategory } : null,
    product.rating ? { "@type": "PropertyValue", name: "امتیاز", value: String(product.rating) } : null,
  ].filter(Boolean)

  if (attributes.length) {
    data.additionalProperty = attributes
  }
  Object.keys(data).forEach((key) => {
    if (data[key] === undefined) delete data[key]
  })

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
}

export function ContactPageSchema() {
  const data = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "تماس با ایران افق | Iran Ofogh",
    description: "صفحه تماس با فروشگاه ایران افق — تلفن، ایمیل، آدرس و فرم ارتباطی",
    url: "https://iranofogh.site/contact",
    mainEntity: {
      "@type": "Organization",
      name: "ایران افق | Iran Ofogh",
      telephone: ["+98-26-91300858", "+98-21-91300858"],
      email: "info@iranofogh.site",
      address: {
        "@type": "PostalAddress",
        streetAddress: "گلشهر، بلوار جمهوری",
        addressLocality: "کرج",
        addressRegion: "البرز",
        addressCountry: "IR",
      },
    },
  }

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
}

export function ServiceSchema({ services }: { services: { name: string; description: string }[] }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Service",
    provider: { "@type": "Organization", name: "ایران افق | Iran Ofogh" },
    areaServed: { "@type": "Country", name: "Iran" },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "خدمات ایران افق",
      itemListElement: services.map((s, i) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: s.name,
          description: s.description,
        },
        position: i + 1,
      })),
    },
  }

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
}

export function BlogPostingSchema({
  article,
}: {
  article: {
    title: string
    excerpt?: string
    image?: string
    slug: string
    publishedAt?: string
    updatedAt?: string
    author?: string
    category?: string
    content?: string
    readTime?: string
  }
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.excerpt || article.title,
    image: article.image
      ? article.image.startsWith("http")
        ? article.image
        : `https://iranofogh.site${article.image}`
      : undefined,
    url: `https://iranofogh.site/blog/${article.slug}`,
    datePublished: article.publishedAt || new Date().toISOString(),
    dateModified: article.updatedAt || article.publishedAt || new Date().toISOString(),
    author: {
      "@type": "Person",
      name: article.author || "تیم ایران افق",
    },
    publisher: {
      "@type": "Organization",
      name: "ایران افق | Iran Ofogh",
      logo: { "@type": "ImageObject", url: "https://iranofogh.site/logo.svg" },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": `https://iranofogh.site/blog/${article.slug}` },
    articleSection: article.category || "عمومی",
    inLanguage: "fa-IR",
    ...(article.readTime ? { timeRequired: article.readTime } : {}),
    ...(article.content ? { articleBody: article.content } : {}),
  }

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
}

export function ItemListSchema({
  name,
  items,
}: {
  name: string
  items: { name: string; url: string }[]
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: item.url.startsWith("http") ? item.url : `https://iranofogh.site${item.url}`,
      name: item.name,
    })),
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  )
}

export function VideoObjectSchema({
  src,
  name,
  description,
}: {
  src: string
  name?: string
  description?: string
}) {
  const data: any = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: name || "ویدیوی محصول ایران افق",
    description: description || "ویدیوی معرفی محصول ایران افق",
    thumbnailUrl: "https://iranofogh.site/images/hero-projector.png",
    uploadDate: new Date().toISOString(),
    contentUrl: src,
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  )
}

export function HowToSchema({
  name,
  description,
  steps,
}: {
  name: string
  description?: string
  steps: { name: string; text: string }[]
}) {
  const data: any = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name,
    description: description || name,
    step: steps.map((s, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      name: s.name,
      text: s.text,
    })),
  }

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
}


export function SiteNavigationElementSchema() {
  const navItems = [
    { name: "صفحه اصلی", url: "https://iranofogh.site/" },
    { name: "محصولات", url: "https://iranofogh.site/products" },
    { name: "پروژکتور", url: "https://iranofogh.site/category/projector" },
    { name: "دوربین مداربسته", url: "https://iranofogh.site/category/security" },
    { name: "برق خورشیدی", url: "https://iranofogh.site/category/solar" },
    { name: "قطعات کامپیوتر", url: "https://iranofogh.site/category/pc" },
    { name: "خدمات", url: "https://iranofogh.site/services" },
    { name: "وبلاگ", url: "https://iranofogh.site/blog" },
    { name: "درباره ما", url: "https://iranofogh.site/about" },
    { name: "تماس با ما", url: "https://iranofogh.site/contact" },
  ]

  const data = {
    "@context": "https://schema.org",
    "@type": "SiteNavigationElement",
    name: "ناوبری اصلی ایران افق",
    description: "منوی اصلی سایت ایران افق",
    hasPart: navItems.map((item, i) => ({
      "@type": "SiteNavigationElement",
      position: i + 1,
      name: item.name,
      url: item.url,
    })),
  }

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
}

export function StoreSchema() {
  const data = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: "ایران افق | Iran Ofogh",
    alternateName: "Iran Ofogh Store",
    url: "https://iranofogh.site",
    image: "https://iranofogh.site/logo.svg",
    description: "فروشگاه تخصصی ویدئو پروژکتور، دوربین مداربسته، برق خورشیدی و قطعات کامپیوتر",
    telephone: ["+98-26-91300858", "+98-21-91300858"],
    email: "info@iranofogh.site",
    address: {
      "@type": "PostalAddress",
      streetAddress: "گلشهر، بلوار جمهوری",
      addressLocality: "کرج",
      addressRegion: "البرز",
      postalCode: "3146718411",
      addressCountry: "IR",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
        opens: "09:00",
        closes: "21:00",
      },
    ],
    priceRange: "$$",
    currenciesAccepted: "IRR",
    paymentAccepted: ["پرداخت آنلاین", "کارت به کارت", "پرداخت در محل"],
    areaServed: { "@type": "Country", name: "Iran" },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "محصولات ایران افق",
      itemListElement: [
        { "@type": "Offer", itemOffered: { "@type": "Product", name: "ویدئو پروژکتور" } },
        { "@type": "Offer", itemOffered: { "@type": "Product", name: "دوربین مداربسته" } },
        { "@type": "Offer", itemOffered: { "@type": "Product", name: "برق خورشیدی" } },
        { "@type": "Offer", itemOffered: { "@type": "Product", name: "قطعات کامپیوتر" } },
      ],
    },
  }

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
}

export function WebPageSchema({
  title,
  description,
  slug,
  datePublished,
  dateModified,
}: {
  title: string
  description: string
  slug: string
  datePublished?: string
  dateModified?: string
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: title,
    description,
    url: `https://iranofogh.site${slug}`,
    ...(datePublished ? { datePublished } : {}),
    ...(dateModified ? { dateModified } : {}),
    isPartOf: {
      "@type": "WebSite",
      name: "ایران افق | Iran Ofogh",
      url: "https://iranofogh.site",
    },
    about: {
      "@type": "Organization",
      name: "ایران افق | Iran Ofogh",
    },
    inLanguage: "fa-IR",
  }

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
}

export function ArticleSchema({
  title,
  excerpt,
  slug,
  publishedAt,
  author,
  category,
  content,
}: {
  title: string
  excerpt?: string
  slug: string
  publishedAt?: string
  author?: string
  category?: string
  content?: string
}) {
  const data: any = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description: excerpt || title,
    url: `https://iranofogh.site${slug}`,
    inLanguage: "fa-IR",
    publisher: {
      "@type": "Organization",
      name: "ایران افق | Iran Ofogh",
    },
  }
  if (publishedAt) data.datePublished = publishedAt
  if (author) data.author = { "@type": "Person", name: author }
  if (category) data.articleSection = category
  if (content) data.articleBody = content

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
}

export function CollectionPageSchema({
  name,
  description,
  slug,
}: {
  name: string
  description?: string
  slug: string
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    description: description || name,
    url: `https://iranofogh.site${slug}`,
    inLanguage: "fa-IR",
    isPartOf: {
      "@type": "WebSite",
      name: "ایران افق | Iran Ofogh",
      url: "https://iranofogh.site",
    },
  }

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
}

