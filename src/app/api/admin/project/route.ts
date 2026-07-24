import { NextRequest, NextResponse } from "next/server"
import { authenticateApiKey } from "@/lib/api-key-auth"
import { prisma } from "@/lib/prisma"
import { requireAdminAuth } from "@/lib/admin-auth"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  const auth = await authenticateApiKey(request)
  if (!auth.authenticated) {
    return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status || 401 })
  }

  try {
    const [products, orders, users, categories, articles, apiKeys] = await Promise.all([
      prisma.product.count(),
      prisma.order.count(),
      prisma.user.count(),
      prisma.category.count(),
      prisma.blogArticle.count(),
      prisma.apiKey.count(),
    ])

    return NextResponse.json({
      success: true,
      data: {
        products,
        orders,
        users,
        categories,
        articles,
        apiKeys,
        timestamp: new Date().toISOString(),
      },
    })
  } catch (error) {
    console.error("[admin/project GET]", error)
    return NextResponse.json({ error: "خطا در دریافت اطلاعات پروژه" }, { status: 500 })
  }
}
