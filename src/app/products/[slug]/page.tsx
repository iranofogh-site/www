import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { ProductDetailClient } from "./product-detail-client"
import { getProductBySlug } from "@/lib/services/productService"
import type { Product } from "@/lib/types"

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params

  try {
    const result = await getProductBySlug(slug)
    const product = result?.product ?? result?.products?.[0]
    if (!product) return {}

    const name = product.nameEn || product.name
    const desc = (product.description || "").replace(/<[^>]*>/g, "").slice(0, 165) || `${name} در فروشگاه ایران افق`
    const image = product.image ? (product.image.startsWith("http") ? product.image : `https://iranofogh.site${product.image}`) : `https://iranofogh.site/images/hero-projector.png`
    const url = `https://iranofogh.site/products/${product.slug}`

    return {
      title: `${name} | ایران افق | Iran Ofogh`,
      description: desc,
      alternates: { canonical: url },
      openGraph: {
        title: `${name} | خرید ویدئو پروژکتور و تجهیزات امنیتی | ایران افق`,
        description: `${desc} - ویدئو پروژکتور استوک با گارانتی، دوربین نظارتی اماکن ورزشی و تجهیزات auxiliary`,
        url,
        siteName: "ایران افق | Iran Ofogh",
        type: "website",
        locale: "fa_IR",
        images: [{ url: image, width: 1200, height: 630, alt: name }],
      },
      twitter: {
        card: "summary_large_image",
        site: "@iranofogh",
        creator: "@iranofogh",
        title: `${name} | خرید ویدئو پروژکتور و تجهیزات امنیتی | ایران افق`,
        description: `${desc} - ویدئو پروژکتور استوک با گارانتی، دوربین نظارتی اماکن ورزشی و تجهیزات auxiliary`,
        images: [image],
      },
      robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    }
  } catch {
    return {}
  }
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params

  const result = await getProductBySlug(slug)
  if (!result) notFound()

  const product = result.product ?? result.products?.[0]
  if (!product) notFound()

  const related = (result.products ?? []).filter((p: Product) => p.slug !== slug).slice(0, 4)

  return (
    <div className="flex-1 px-4 py-8">
      <div className="mx-auto max-w-4xl">
        <ProductDetailClient product={product} relatedProducts={related} />
      </div>
    </div>
  )
}
