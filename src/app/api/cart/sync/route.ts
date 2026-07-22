import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserFromRequest } from "@/lib/auth-api"
import { cookies } from "next/headers"
import { v4 as uuidv4 } from "uuid"

// Helper to get session ID from cookie
function getSessionId(cookieStore: Awaited<ReturnType<typeof cookies>>): string | null {
  return cookieStore.get("cart_sid")?.value ?? null
}

// GET /api/cart/sync — Get cart items (works for logged-in & guest)
export async function GET(request: Request) {
  try {
    const user = getUserFromRequest(request)
    let items: any[] = []

    if (user) {
      const cart = await prisma.cart.findUnique({
        where: { userId: user.id },
        include: { items: true },
      })
      if (cart) items = cart.items
    } else {
      const cookieStore = await cookies()
      const sid = getSessionId(cookieStore)
      if (sid) {
        const cart = await prisma.cart.findUnique({
          where: { sessionId: sid },
          include: { items: true },
        })
        if (cart) items = cart.items
      }
    }

    return NextResponse.json({
      items: items.map((i) => ({
        id: i.id,
        productId: i.productId,
        name: i.name,
        price: i.price,
        qty: i.qty,
        variant: i.variant,
        image: i.image,
      })),
    })
  } catch (err) {
    console.error("[cart/sync GET]", err)
    return NextResponse.json({ items: [] })
  }
}

// POST /api/cart/sync — Save cart (logged-in or guest)
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { items } = body as {
      items?: { productId: string; name: string; price: number; qty: number; variant?: string; image?: string }[]
    }
    if (!Array.isArray(items)) {
      return NextResponse.json({ error: "Invalid items" }, { status: 400 })
    }

    const user = getUserFromRequest(request)
    let cartId: string | null = null
    let cookieSid: string | null = null

    const itemData = items.map((i) => ({
      productId: i.productId,
      name: i.name,
      price: i.price,
      qty: Math.max(1, i.qty),
      variant: i.variant ?? null,
      image: i.image ?? null,
    }))

    if (user) {
      // Logged-in user cart
      const existing = await prisma.cart.findUnique({ where: { userId: user.id } })
      if (existing) {
        await prisma.cartItem.deleteMany({ where: { cartId: existing.id } })
        await prisma.cart.update({
          where: { id: existing.id },
          data: { items: { create: itemData } },
        })
        cartId = existing.id
      } else {
        const cart = await prisma.cart.create({
          data: { userId: user.id, items: { create: itemData } },
        })
        cartId = cart.id
      }
    } else {
      // Guest cart
      const cookieStore = await cookies()
      let sid = getSessionId(cookieStore)
      if (!sid) {
        sid = uuidv4()
        cookieSid = sid
      }

      const existing = await prisma.cart.findUnique({ where: { sessionId: sid } })
      if (existing) {
        await prisma.cartItem.deleteMany({ where: { cartId: existing.id } })
        await prisma.cart.update({
          where: { id: existing.id },
          data: { items: { create: itemData } },
        })
        cartId = existing.id
      } else {
        const cart = await prisma.cart.create({
          data: { sessionId: sid, items: { create: itemData } },
        })
        cartId = cart.id
      }
    }

    return NextResponse.json({ success: true, cartId, cookieSid })
  } catch (err) {
    console.error("[cart/sync POST]", err)
    return NextResponse.json({ error: "خطا در ذخیره سبد خرید" }, { status: 500 })
  }
}

// DELETE /api/cart/sync — Clear entire cart
export async function DELETE(request: Request) {
  try {
    const user = getUserFromRequest(request)
    let where: { userId?: string; sessionId?: string } = {}

    if (user) {
      where = { userId: user.id }
    } else {
      const cookieStore = await cookies()
      const sid = getSessionId(cookieStore)
      if (sid) where = { sessionId: sid }
    }

    const cart = await prisma.cart.findFirst({ where })
    if (cart) {
      await prisma.cartItem.deleteMany({ where: { cartId: cart.id } })
      await prisma.cart.delete({ where: { id: cart.id } })
    }

    return NextResponse.json({ success: true, message: "سبد خرید خالی شد" })
  } catch (err) {
    console.error("[cart/sync DELETE]", err)
    return NextResponse.json({ error: "خطا در حذف سبد خرید" }, { status: 500 })
  }
}
