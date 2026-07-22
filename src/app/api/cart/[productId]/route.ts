import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { getUserFromRequest } from "@/lib/auth-api"
import type { NextRequest } from "next/server"

// PUT /api/cart/[productId] — update quantity for a specific product
export async function PUT(
  _request: NextRequest,
  { params }: { params: Promise<{ productId: string }> },
) {
  try {
    const user = getUserFromRequest(_request)
    if (!user) {
      return NextResponse.json({ error: "لطفاً ابتدا وارد حساب خود شوید" }, { status: 401 })
    }

    const { productId } = await params
    const body = await _request.json()
    const { qty } = body as { qty?: number }

    if (!qty || qty < 1) {
      return NextResponse.json({ error: "تعداد باید حداقل ۱ باشد" }, { status: 400 })
    }

    const supabase = createAdminClient()
    if (!supabase) {
      return NextResponse.json({ error: "خطا در ارتباط با پایگاه داده" }, { status: 500 })
    }

    const { error } = await supabase
      .from("cart_items")
      .update({ quantity: qty })
      .eq("user_id", user.id)
      .eq("product_id", productId)

    if (error) {
      console.error("[cart PUT] error:", error.message)
      return NextResponse.json({ error: "خطا در بروزرسانی سبد خرید" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error("[cart PUT]", err)
    return NextResponse.json({ error: "خطا در بروزرسانی سبد خرید" }, { status: 500 })
  }
}

// DELETE /api/cart/[productId] — remove a product from cart
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ productId: string }> },
) {
  try {
    const user = getUserFromRequest(_request)
    if (!user) {
      return NextResponse.json({ error: "لطفاً ابتدا وارد حساب خود شوید" }, { status: 401 })
    }

    const { productId } = await params

    const supabase = createAdminClient()
    if (!supabase) {
      return NextResponse.json({ error: "خطا در ارتباط با پایگاه داده" }, { status: 500 })
    }

    const { error } = await supabase
      .from("cart_items")
      .delete()
      .eq("user_id", user.id)
      .eq("product_id", productId)

    if (error) {
      console.error("[cart DELETE] error:", error.message)
      return NextResponse.json({ error: "خطا در حذف از سبد خرید" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error("[cart DELETE]", err)
    return NextResponse.json({ error: "خطا در حذف از سبد خرید" }, { status: 500 })
  }
}
