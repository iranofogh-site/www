import { Metadata } from "next"
import { categories } from "@/data/site-data"
import { CategoryPageClient } from "./category-client"
import { WebPageSchema } from "@/components/seo/structured-data"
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
  }
}

export default async function CategoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const cat = categories.find((c) => c.id === id) ?? null

  return (
    <>
      {cat ? (
        <WebPageSchema
          title={cat.name}
          description={cat.description || `خرید ${cat.name} با بهترین قیمت و گارانتی معتبر از ایران افق`}
          slug={`/category/${id}`}
        />
      ) : null}
      <CategoryPageClient id={id} cat={cat} />
    </>
  )
}
