import { Metadata } from "next"
import { categories } from "@/data/site-data"
import { CategoryPageClient } from "./category-client"
import { BreadcrumbListSchema, CollectionPageSchema, ItemListSchema } from "@/components/seo/structured-data"
import type { CategoryId } from "@/lib/types"

const VALID_IDS: CategoryId[] = ["projector", "security", "solar", "pc"]

export function generateStaticParams() {
  return VALID_IDS.map((id) => ({ id }))
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const cat = categories.find((c) => c.id === id)
  if (!cat) return { title: "دسته‌بندی | ایران افق" }
  return {
    title: `${cat.name} | ایران افق | Iran Ofogh`,
    description: cat.description || `خرید ${cat.name} با بهترین قیمت و گارانتی معتبر از ایران افق`,
    alternates: {
      canonical: `https://iranofogh.site/category/${id}`,
    },
    robots: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  }
}

export default async function CategoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const cat = categories.find((c) => c.id === id) ?? null

  const breadcrumbItems = cat
    ? [
        { name: "صفحه اصلی", href: "/" },
        { name: "محصولات", href: "/products" },
        { name: cat.name },
      ]
    : []

  const subItems = cat
    ? [
        { name: `خرید ${cat.name}`, url: `/category/${id}` },
        { name: "تماس با ایران افق", url: "/contact" },
      ]
    : []

  return (
    <>
      {cat ? (
        <>
          <BreadcrumbListSchema items={breadcrumbItems} />
          <CollectionPageSchema
            name={cat.name}
            description={cat.description || `خرید ${cat.name} با بهترین قیمت و گارانتی معتبر از ایران افق`}
            slug={`/category/${id}`}
          />
          <ItemListSchema name={`محصولات ${cat.name}`} items={subItems} />
        </>
      ) : null}
      <CategoryPageClient id={id} cat={cat} />
    </>
  )
}
