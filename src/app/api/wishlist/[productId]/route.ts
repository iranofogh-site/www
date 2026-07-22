import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { getUserFromRequest } from "@/lib/auth-api"
import type { NextRequest } from "next/server"

// DELETE /api/wishlist/[productId] — remove item from wishlist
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
      .from("wishlist_items")
      .delete()
      .eq("user_id", user.id)
      .eq("product_id", productId)

    if (error) {
      console.error("[wishlist DELETE] error:", error.message)
      return NextResponse.json({ error: "خطا در حذف از علاقه‌مندی‌ها" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error("[wishlist DELETE]", err)
    return NextResponse.json({ error: "خطا در حذف از علاقه‌مندی‌ها" }, { status: 500 })
  }
}
