// ─── Payment Gateway Shared Types & Utilities ──────────────────────
import { prisma } from "@/lib/prisma"
import { emit } from "@/lib/event-bus"

export interface PaymentRequest {
  orderId: string
  amount: number
  userId: string
  callbackUrl: string
  description?: string
  mobile?: string
  email?: string
}

export interface PaymentResponse {
  success: boolean
  authority?: string
  redirectUrl?: string
  transactionId?: string
  error?: string
  details?: Record<string, unknown>
}

export interface PaymentVerifyRequest {
  authority: string
  amount: number
  orderId: string
  transactionId?: string
}

export interface PaymentVerifyResponse {
  success: boolean
  refId?: string
  cardPan?: string
  message?: string
}

export type GatewayName = "mellat" | "saman" | "pasargad" | "zarinpal" | "wallet"

export async function verifyOrderPayment(
  gateway: GatewayName,
  refId: string,
  orderId: string,
  amount: number
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await tx.order.update({
      where: { orderId },
      data: {
        paymentStatus: "paid",
        paymentMethod: gateway,
        paidAt: new Date(),
        transactionId: refId,
      },
    })

    const order = await tx.order.findUnique({ where: { orderId } })
    if (order?.userId) {
      const wallet = await tx.wallet.findUnique({ where: { userId: order.userId } })
      if (wallet) {
        const pointsEarned = Math.floor(amount * 0.01)
        await tx.wallet.update({
          where: { id: wallet.id },
          data: { points: wallet.points + pointsEarned, totalSpent: wallet.totalSpent + amount },
        })
        await tx.pointsHistory.create({
          data: {
            userId: order.userId,
            points: pointsEarned,
            type: "purchase",
            source: `order:${orderId}`,
            balanceBefore: wallet.points,
            balanceAfter: wallet.points + pointsEarned,
          },
        })
      }
    }
  })

  emit("payment:success", { orderId, amount, gateway, refId })
}

export function generateCallbackUrl(gateway: GatewayName): string {
  const base = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"
  return `${base}/api/payment/${gateway}/verify`
}
