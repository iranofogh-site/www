import { NextResponse } from "next/server"

export const runtime = "nodejs"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const productId = searchParams.get("productId")
    const slug = searchParams.get("slug")
    const action = searchParams.get("action") || "product"

    if (action === "shipping") {
      const data = {
        shippingMethods: [
          {
            id: "standard",
            name: "پست معمولی",
            cost: 35000,
            freeThreshold: 10000000,
            estimatedDays: { min: 2, max: 5 },
            active: true,
          },
          {
            id: "express",
            name: "تیپاکس",
            cost: 45000,
            freeThreshold: 15000000,
            estimatedDays: { min: 1, max: 2 },
            active: true,
          },
          {
            id: "tehran",
            name: "ارسال تهران Same-day",
            cost: 25000,
            freeThreshold: 8000000,
            estimatedDays: { min: 0, max: 1 },
            active: true,
          },
        ],
        destination: { country: "IR" },
      }

      const envelope = {
        "@context": "https://schema.org",
        "@type": "OfferShippingDetails",
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "IR" },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 2, unitCode: "DAY" },
          transitTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 5, unitCode: "DAY" },
        },
      }

      return NextResponse.json({ data, schema: envelope })
    }

    if (action === "returns") {
      const envelope = {
        "@context": "https://schema.org",
        "@type": "MerchantReturnPolicy",
        applicableCountry: "IR",
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 7,
        returnMethod: "https://schema.org/ReturnByMail",
        returnFees: "https://schema.org/FreeReturn",
        description: "تا ۷ روز کاری در صورت نقص یا مغایرت، با بسته‌بندی اولیه",
      }

      return NextResponse.json({ data: envelope, schema: envelope })
    }

    if (action === "categories") {
      const categories = [
        { id: "solar", name: "برق خورشیدی", slug: "solar", productCount: 12 },
        { id: "cctv", name: "دوربین مداربسته", slug: "cctv", productCount: 34 },
        { id: "projector", name: "ویدئو پروژکتور", slug: "projector", productCount: 18 },
        { id: "network", name: "تجهیزات شبکه", slug: "network", productCount: 22 },
      ]

      const schema = {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: "دسته‌بندی محصولات ایران افق",
        description: "همه دسته‌بندی‌های تجهیزات مداربسته، برق خورشیدی و شبکه",
        url: "https://iranofogh.site/categories",
        numberOfItems: categories.reduce((sum, c) => sum + c.productCount, 0),
      }

      return NextResponse.json({ data: categories, schema })
    }

    if (action === "brands") {
      const brands = [
        { id: "dahua", name: "داهوا", productCount: 45 },
        { id: "hikvision", name: "هایک ویژن", productCount: 38 },
        { id: "solar-ak25", name: "AK25", productCount: 12 },
        { id: "tp-link", name: "TP-Link", productCount: 27 },
      ]

      const schema = {
        "@context": "https://schema.org",
        "@type": "Brand",
        name: "ایران افق | Iran Ofogh",
        description: "فروشگاه رسمی تجهیزات مداربسته، برق خورشیدی و شبکه",
        url: "https://iranofogh.site",
      }

      return NextResponse.json({ data: brands, schema })
    }

    if (action === "discounts") {
      const discounts = [
        {
          id: "summer-2026",
          name: "جشنواره تابستان ۱۴۰۵",
          type: "percentage",
          value: 15,
          applicableCategories: ["solar", "projector"],
          startsAt: "2026-06-01T00:00:00Z",
          endsAt: "2026-07-31T23:59:59Z",
          active: true,
        },
        {
          id: "new-customer",
          name: "تخفیف اولین خرید",
          type: "fixed",
          value: 200000,
          applicableCategories: [],
          startsAt: "2026-01-01T00:00:00Z",
          endsAt: "2026-12-31T23:59:59Z",
          active: true,
        },
      ]

      const schema = {
        "@context": "https://schema.org",
        "@type": "Offer",
        description: "تخفیف‌های ویژه ایران افق",
        url: "https://iranofogh.site/discounts",
      }

      return NextResponse.json({ data: discounts, schema })
    }

    if (!productId && !slug) {
      return NextResponse.json({ error: "productId یا slug الزامی است" }, { status: 400 })
    }

    let productUrl = new URL(request.url)
    productUrl.pathname = "/api/products"
    if (productId) productUrl.searchParams.set("id", productId)
    if (slug) productUrl.searchParams.set("slug", slug)

    const productFetchRes = await fetch(productUrl.toString())
    const productData = await productFetchRes.json()
    if (!productFetchRes.ok || !productData.product) {
      return NextResponse.json({ error: "محصول یافت نشد" }, { status: 404 })
    }

    const product = productData.product
    const stockStatus = (product.stock ?? 0) > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"

    const baseOffer = {
      "@type": "Offer",
      url: `https://iranofogh.site/products/${product.slug}`,
      priceCurrency: "IRR",
      price: product.price,
      availability: stockStatus,
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: "ایران افق | Iran Ofogh" },
    }

    const saleOffer = product.oldPrice && product.oldPrice > product.price
      ? {
          priceValidUntil: product.saleEndsAt || undefined,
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
        }
      : {}

    const offer = { ...baseOffer, ...saleOffer }

    const schema = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description: product.shortDesc,
      image: product.image?.startsWith("http") ? product.image : `https://iranofogh.site${product.image}`,
      sku: product.id,
      mpn: product.mpn || product.id,
      brand: product.brand ? { "@type": "Brand", name: product.brand } : undefined,
      category: product.category,
      offers: offer,
      aggregateRating: product.rating
        ? {
            "@type": "AggregateRating",
            ratingValue: product.rating,
            reviewCount: product.reviewCount ?? 0,
            bestRating: 5,
            worstRating: 1,
          }
        : undefined,
    }

    const data = {
      id: product.id,
      slug: product.slug,
      name: product.name,
      nameEn: product.nameEn,
      brand: product.brand,
      category: product.category,
      subCategory: product.subCategory,
      price: product.price,
      oldPrice: product.oldPrice,
      stock: product.stock,
      availability: stockStatus,
      image: product.image,
      shortDesc: product.shortDesc,
      rating: product.rating,
      reviewCount: product.reviewCount,
      url: `https://iranofogh.site/products/${product.slug}`,
      schema,
      shipping: {
        methods: [
          { id: "standard", name: "پست معمولی", cost: 35000, estimatedDays: [2, 5] },
          { id: "express", name: "تیپاکس", cost: 45000, estimatedDays: [1, 2] },
        ],
      },
      returns: {
        merchantReturnDays: 7,
        returnMethod: "https://schema.org/ReturnByMail",
        returnFees: "https://schema.org/FreeReturn",
      },
    }

    return NextResponse.json({ data, schema })
  } catch (error) {
    console.error("[agentic-commerce GET]", error)
    return NextResponse.json({ error: "خطا در دریافت داده" }, { status: 500 })
  }
}
