import { NextResponse } from "next/server"
import { getProductById, getProductBySlug, getProductList } from "@/lib/services/productService"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get("category")
    const id = searchParams.get("id")
    const slug = searchParams.get("slug")
    const flashSale = searchParams.get("flashSale") === "true"

    if (id) {
      const product = await getProductById(id)
      if (!product) return NextResponse.json({ error: "محصول یافت نشد" }, { status: 404 })
      return NextResponse.json({ product })
    }

    if (slug) {
      const result = await getProductBySlug(slug)
      if (!result) return NextResponse.json({ error: "محصول یافت نشد" }, { status: 404 })
      return NextResponse.json(result)
    }

    const data = await getProductList(category, flashSale)
    return NextResponse.json(data)
  } catch (error) {
    console.error("[products GET]", error)
    return NextResponse.json({ error: "خطا در دریافت محصولات" }, { status: 500 })
  }
}
