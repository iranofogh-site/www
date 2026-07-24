// ─── Guest-to-User Cart Merge ──────────────────────────────────
import { prisma } from "@/lib/prisma"

/**
 * Merge a guest's cart into the logged-in user's cart.
 * Call this after login/signup when a guest session ID is available.
 *
 * Items in the user's existing cart are kept; guest items are added
 * only if the product isn't already in the user's cart (to avoid
 * duplicates). Quantities are summed for matching products.
 */
export async function mergeCartOnLogin(
  userId: string,
  sessionId: string
): Promise<void> {
  const [guestCart, userCart] = await Promise.all([
    prisma.cart.findUnique({
      where: { sessionId },
      include: { items: true },
    }),
    prisma.cart.findUnique({
      where: { userId },
      include: { items: true },
    }),
  ])

  if (!guestCart || guestCart.items.length === 0) {
    // Clean up empty guest cart
    if (guestCart) {
      await prisma.cart.delete({ where: { id: guestCart.id } })
    }
    return
  }

  const userItemMap = new Map(
    (userCart?.items ?? []).map((i) => [
      `${i.productId}:${i.variant ?? ""}`,
      i,
    ])
  )

  for (const guestItem of guestCart.items) {
    const key = `${guestItem.productId}:${guestItem.variant ?? ""}`
    const existing = userItemMap.get(key)

    if (existing) {
      // Sum quantities
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { qty: existing.qty + guestItem.qty },
      })
    } else {
      // Move guest item to user's cart
      if (!userCart) {
        await prisma.cart.create({
          data: {
            userId,
            items: {
              create: {
                productId: guestItem.productId,
                name: guestItem.name,
                price: guestItem.price,
                qty: guestItem.qty,
                variant: guestItem.variant,
                image: guestItem.image,
              },
            },
          },
        })
      } else {
        await prisma.cartItem.create({
          data: {
            cartId: userCart.id,
            productId: guestItem.productId,
            name: guestItem.name,
            price: guestItem.price,
            qty: guestItem.qty,
            variant: guestItem.variant,
            image: guestItem.image,
          },
        })
      }
    }
  }

  // Delete guest cart
  await prisma.cartItem.deleteMany({ where: { cartId: guestCart.id } })
  await prisma.cart.delete({ where: { id: guestCart.id } })


}
