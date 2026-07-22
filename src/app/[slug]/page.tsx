import { notFound } from "next/navigation"
import { getPageBySlug } from "@/lib/pages"

export const dynamic = "force-dynamic"

export default async function PublicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const page = getPageBySlug(slug)
  if (!page || page.status !== "published") {
    notFound()
  }
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-6 border-b pb-4 text-2xl font-bold">{page.title}</h1>
      <div
        className="prose prose-sm max-w-none rtl:text-right"
        dangerouslySetInnerHTML={{ __html: page.content }}
      />
    </main>
  )
}
