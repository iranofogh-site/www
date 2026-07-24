import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { requireAdminAuth } from "@/lib/admin-auth"

export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    // Get comments from Comment model (blog comments)
    const blogComments = await db.comment.findMany({
      include: { user: { select: { id: true, name: true, email: true, avatar: true } } },
      orderBy: { createdAt: "desc" },
      take: 200,
    })

    // Get product reviews
    const productReviews = await db.productReview.findMany({
      include: { user: { select: { id: true, name: true, email: true, avatar: true } }, product: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
      take: 200,
    })

    // Also get blog info for comments
    const blogSlugs = [...new Set(blogComments.map((c) => c.targetId).filter(Boolean))]
    const articles = blogSlugs.length > 0
      ? await db.blogArticle.findMany({ where: { slug: { in: blogSlugs } }, select: { slug: true, title: true } })
      : []
    const articleMap = new Map(articles.map((a) => [a.slug, a.title]))

    // Transform Comment model entries
    const blogEntries = blogComments.map((c) => ({
      id: c.id,
      content: c.content,
      status: c.status,
      createdAt: c.createdAt.toISOString(),
      userId: c.userId,
      user: c.user,
      targetId: c.targetId,
      targetType: c.targetType,
      parentId: c.parentId,
      rating: undefined as number | undefined,
      articleId: c.targetType === "blog" ? c.targetId : null,
      article: c.targetType === "blog" ? { title: articleMap.get(c.targetId) || "—" } : null,
      productId: c.targetType === "product" ? c.targetId : null,
      product: null as { name: string } | null,
      replies: [] as unknown[],
    }))

    // Transform ProductReview entries
    const reviewEntries = productReviews.map((r) => ({
      id: r.id,
      content: r.comment,
      status: r.status,
      createdAt: r.createdAt.toISOString(),
      userId: r.userId,
      user: r.user,
      targetId: r.productId,
      targetType: "product",
      parentId: null,
      rating: r.rating,
      articleId: null,
      article: null,
      productId: r.productId,
      product: r.product ? { name: r.product.name } : null,
      replies: [] as unknown[],
    }))

    // Merge, sorted by date desc
    const all = [...blogEntries, ...reviewEntries]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    // Fetch replies for parent comments
    const parentIds = blogEntries.filter((c) => !c.parentId).map((c) => c.id)
    if (parentIds.length > 0) {
      const replies = await db.comment.findMany({
        where: { parentId: { in: parentIds } },
        include: { user: { select: { id: true, name: true, email: true, avatar: true } } },
        orderBy: { createdAt: "asc" },
      })
      const replyMap = new Map<string, unknown[]>()
      for (const r of replies) {
        if (r.parentId) {
          if (!replyMap.has(r.parentId)) replyMap.set(r.parentId, [])
          replyMap.get(r.parentId)!.push({
            id: r.id,
            content: r.content,
            status: r.status,
            createdAt: r.createdAt.toISOString(),
            userId: r.userId,
            user: r.user,
            parentId: r.parentId,
          })
        }
      }
      for (const entry of blogEntries) {
        if (replyMap.has(entry.id)) {
          entry.replies = replyMap.get(entry.id)!
        }
      }
    }

    return NextResponse.json({ comments: all })
  } catch (error) {
    console.error("[admin/comments GET]", error)
    return NextResponse.json({ comments: [] })
  }
}

export async function PUT(request: Request) {
  const adminAuth = requireAdminAuth(request, "content.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const body = await request.json()
    const { id, status } = body
    if (!id || !status) {
      return NextResponse.json({ error: "شناسه و وضعیت الزامی است" }, { status: 400 })
    }

    // Try Comment first, then ProductReview
    const comment = await db.comment.findUnique({ where: { id } }).catch(() => null)
    if (comment) {
      await db.comment.update({ where: { id }, data: { status } })
    } else {
      await db.productReview.update({ where: { id }, data: { status } }).catch(() => {
        throw new Error("نظر یافت نشد")
      })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[admin/comments PUT]", error)
    return NextResponse.json({ error: "خطا در بروزرسانی وضعیت" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const adminAuth = requireAdminAuth(request, "content.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const body = await request.json()
    const { content, parentId } = body
    if (!content?.trim()) {
      return NextResponse.json({ error: "متن نظر الزامی است" }, { status: 400 })
    }

    // Find first available user for the foreign key reference
    let userId = "admin"
    const firstUser = await db.user.findFirst({ orderBy: { createdAt: "asc" }, select: { id: true } })
    if (firstUser) userId = firstUser.id

    const comment = await db.comment.create({
      data: {
        userId,
        targetId: parentId || "reply",
        targetType: "reply",
        parentId: parentId || null,
        content: content.trim(),
        status: "approved",
      },
    })

    return NextResponse.json({ comment }, { status: 201 })
  } catch (error) {
    console.error("[admin/comments POST]", error)
    return NextResponse.json({ error: "خطا در ثبت پاسخ" }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  const adminAuth = requireAdminAuth(request, "content.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")
    if (!id) return NextResponse.json({ error: "شناسه الزامی است" }, { status: 400 })

    // Try Comment first, then ProductReview
    const comment = await db.comment.findUnique({ where: { id } }).catch(() => null)
    if (comment) {
      await db.comment.delete({ where: { id } })
    } else {
      await db.productReview.delete({ where: { id } }).catch(() => {
        throw new Error("نظر یافت نشد")
      })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[admin/comments DELETE]", error)
    return NextResponse.json({ error: "خطا در حذف نظر" }, { status: 500 })
  }
}
