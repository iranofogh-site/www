import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { Events, emit } from "@/lib/event-bus"

// POST /api/checkout/guest - Guest checkout
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { customerName, customerPhone, customerEmail, address, city, province, postalCode, items, subtotal, shipping, total, notes } = body

    if (!customerName || !customerPhone || !address || !city || !items?.length) {
      return NextResponse.json({ error: "Required fields missing: customerName, customerPhone, address, city, items" }, { status: 400 })
    }

    // Generate order ID
    const date = new Date()
    const dateStr = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`
    const count = await prisma.order.count()
    const orderId = `IO-${dateStr}-${String(count + 1).padStart(4, "0")}`

    // Create or find guest user
    let user = await prisma.user.findFirst({
      where: {
        OR: [
          { phone: customerPhone },
          ...(customerEmail ? [{ email: customerEmail }] : []),
        ],
      },
    })

    if (!user) {
      user = await prisma.user.create({
        data: {
          name: customerName,
          phone: customerPhone,
          email: customerEmail || `${customerPhone.replace(/[^0-9]/g, "")}@guest.iranofogh.ir`,
          role: "customer",
          phoneVerified: true,
        },
      })
    }

    // Create order
    const order = await prisma.order.create({
      data: {
        orderId,
        userId: user.id,
        customerName,
        customerPhone,
        customerEmail,
        address,
        city,
        province: province || null,
        postalCode: postalCode || null,
        notes: notes || null,
        subtotal: subtotal || 0,
        shipping: shipping || 0,
        total: total || subtotal || 0,
        status: "pending",
        paymentMethod: "cod",
        paymentStatus: "unpaid",
        items: {
          create: items.map((item: any) => ({
            productId: item.productId || null,
            name: item.name,
            price: item.price,
            qty: item.qty,
            variant: item.variant || null,
            image: item.image || null,
          })),
        },
      },
      include: { items: true },
    })

    emit(Events.ORDER_CREATED, { orderId, userId: user.id, total: order.total, isGuest: true })

    return NextResponse.json({
      success: true,
      orderId: order.orderId,
      message: "سفارش با موفقیت ثبت شد",
      order,
    }, { status: 201 })
  } catch (error) {
    console.error("[Guest Checkout] Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
