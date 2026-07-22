import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerUser } from "@/lib/auth-api"
import { requestPayment, verifyPayment } from "@/lib/payment/mellat"
import { verifyOrderPayment, generateCallbackUrl } from "@/lib/payment"

export async function POST(request: Request) {
  try {
    const user = await getServerUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { orderId } = await request.json()
    if (!orderId) return NextResponse.json({ error: "Order ID required" }, { status: 400 })

    const order = await prisma.order.findUnique({ where: { orderId } })
    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 })
    if (order.paymentStatus === "paid") return NextResponse.json({ error: "Already paid" }, { status: 400 })

    const result = await requestPayment({
      orderId: order.orderId,
      amount: order.total,
      userId: user.id,
      callbackUrl: generateCallbackUrl("mellat"),
      description: `پرداخت سفارش ${order.orderId}`,
      mobile: user.phone || undefined,
    })

    if (result.success) {
      await prisma.order.update({
        where: { orderId: order.orderId },
        data: { transactionId: result.authority },
      })
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error("[Mellat Pay] Error:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const authority = searchParams.get("RefId")
    const orderId = searchParams.get("SaleOrderId")
    const resCode = searchParams.get("ResCode")

    if (!authority || !orderId || resCode !== "0") {
      return NextResponse.redirect(
        new URL("/checkout/result?status=failed&error=پرداخت ناموفق بود", request.url)
      )
    }

    const order = await prisma.order.findUnique({ where: { orderId } })
    if (!order) {
      return NextResponse.redirect(
        new URL("/checkout/result?status=error&error=سفارش یافت نشد", request.url)
      )
    }

    const result = await verifyPayment({ authority, amount: order.total, orderId })

    if (result.success) {
      await verifyOrderPayment("mellat", result.refId || authority, orderId, order.total)
      return NextResponse.redirect(
        new URL(`/checkout/result?status=success&refId=${result.refId || authority}`, request.url)
      )
    }

    return NextResponse.redirect(
      new URL(`/checkout/result?status=failed&error=${encodeURIComponent(result.message || "خطا")}`, request.url)
    )
  } catch (error) {
    console.error("[Mellat Verify] Error:", error)
    return NextResponse.redirect(new URL("/checkout/result?status=error", request.url))
  }
}
