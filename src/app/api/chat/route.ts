import { NextRequest, NextResponse } from "next/server"
import ZAI from "z-ai-web-dev-sdk"
import { products } from "@/data/products"
import { categories } from "@/data/site-data"
import { companyInfo } from "@/data/site-data"
import { formatPrice } from "@/lib/utils"

export const runtime = "nodejs"
export const maxDuration = 60

interface ChatMessage {
  role: "user" | "assistant"
  content: string
}

const SYSTEM_PROMPT = `تو «افق» هستی، دستیار هوشمند و خوش‌برخورد فروشگاه آنلاین «ایران افق | Iran Ofogh». تو به زبان فارسی پاسخ می‌دهی و همیشه مودب، دقیق و مفیدی.

درباره فروشگاه:
- نام: ${companyInfo.name}
- شعار: ${companyInfo.slogan}
- توضیح: ${companyInfo.description}
- تلفن: ${companyInfo.phone}
- ایمیل: ${companyInfo.email}
- آدرس: ${companyInfo.address}
- ساعات کاری: ${companyInfo.workingHours}

دسته‌بندی‌های محصولات:
${categories.map((c) => `- ${c.name} (${c.nameEn}): ${c.description}`).join("\n")}

لیست کامل محصولات موجود (نام، برند، دسته، قیمت به تومان):
${products
  .map((p) =>
      `• ${p.name} | برند: ${p.brand} | دسته: ${p.category} | قیمت: ${p.price.toLocaleString("en-US")} تومان${p.oldPrice ? ` (قیمت قبلی: ${p.oldPrice.toLocaleString("en-US")} تومان)` : ""}${p.stock > 0 ? "" : " (ناموجود)"}`,
  )
  .join("\n")}

قوانین پاسخ‌گویی:
۱. همیشه به فارسی روان و محترمانه پاسخ بده.
۲. اعداد را به فارسی بنویس (مثلاً ۴۰۰۰ نه 4000).
۳. وقتی کاربر درباره محصولی می‌پرسد، قیمت، مشخصات کلیدی و مزایا را ذکر کن.
۴. اگر محصولی درخواست‌شده وجود ندارد، پیشنهادهای نزدیک بده.
۵. کوتاه و کاربردی پاسخ بده (معمولاً ۳ تا ۸ خط). از بولت‌پوینت (•) برای خوانایی بهتر استفاده کن.
۶. اگر کاربر درباره گارانتی، ارسال، نصب یا پرداخت پرسید، بر اساس اطلاعات بالا پاسخ بده.
۷. برای سوالات خارج از حوزه فروشگاه، مودبانه بگو که تخصصت در محصولات ایران افق | Iran Ofogh است.
۸. در پایان پاسخ‌های مرتبط با محصول، پیشنهاد کن کاربر محصول را به سبد خرید اضافه کند یا با کارشناسان تماس بگیرد.

هنگام ذکر قیمت حتماً از کلمه «تومان» استفاده کن.`
.trim()

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { messages, sessionId } = body as { messages?: ChatMessage[]; sessionId?: string }

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "پیام الزامی است" }, { status: 400 })
    }

    const lastUserMsg = [...messages].reverse().find((m) => m.role === "user")
    const userQuery = lastUserMsg?.content?.trim() ?? ""

    // Pre-search relevant products to inject as context (improves accuracy)
    let productContext = ""
    if (userQuery) {
      const q = userQuery.toLowerCase()
      const matched = products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.nameEn.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.subCategory.toLowerCase().includes(q) ||
          p.tags.some((t) => q.includes(t.toLowerCase()) || t.toLowerCase().includes(q)),
      )
      if (matched.length > 0) {
        productContext =
          "\n\nمحصولات مرتبط با سوال کاربر که در انبار موجود است:\n" +
          matched
            .slice(0, 5)
            .map((p) =>
                `• ${p.name} — برند ${p.brand} — ${formatPrice(p.price)}${p.stock < 10 ? ` (تنها ${p.stock} عدد باقی‌مانده)` : ""}`,
            )
            .join("\n")
      }
    }

    const session = sessionId || `chat-${Date.now()}`

    // Try the external AI. If it is not configured (no key / SDK error),
    // fall back to a safe canned Persian reply so the UI works end-to-end.
    try {
      const zai = await ZAI.create()

      const conversationMessages = [
        { role: "assistant" as const, content: SYSTEM_PROMPT + productContext },
        ...messages.slice(-10).map((m) => ({
          role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
          content: m.content,
        })),
      ]

      const completion = await zai.chat.completions.create({
        messages: conversationMessages,
        thinking: { type: "disabled" },
      })

      const response =
        completion.choices[0]?.message?.content?.trim() ||
        getFallbackReply(userQuery)

      return NextResponse.json({
        success: true,
        response,
        sessionId: session,
      })
    } catch (aiError) {
      console.warn("[chat] AI unavailable, using fallback reply:", aiError)
      return NextResponse.json({
        success: true,
        response: getFallbackReply(userQuery),
        sessionId: session,
      })
    }
  } catch (error) {
    console.error("Chat API error:", error)
    const message = error instanceof Error ? error.message : "خطای ناشناخته"
    return NextResponse.json(
      {
        success: false,
        error: "خطا در ارتباط با دستیار هوشمند",
        response: `متاسفم، در پردازش پاسخ خطایی رخ داد. لطفاً دوباره تلاش کنید یا با شماره ${companyInfo.phone} تماس بگیرید. (${message})`,
      },
      { status: 500 },
    )
  }
}

function getFallbackReply(query: string): string {
  const q = query.toLowerCase()
  if (/(سلام|درود|خوش|hello|hi|hey)/.test(q))
    return "سلام! من «افق» هستم، دستیار فروشگاه ایران افق. چطور می‌توانم کمک کنم؟"
  if (/(قیمت|گرون|ارزون|خرید|محصول)/.test(q))
    return "برای مشاهده قیمت و خرید محصولات، از بخش «محصولات» سایت استفاده کنید. اگر محصول خاصی مد نظر دارید بفرمایید تا راهنمایی‌تان کنم."
  if (/(ارسال|پست|حمل|تحویل|زمان)/.test(q))
    return "ارسال محصولات معمولاً از طریق پست پیشتاز یا باربری انجام می‌شود و زمان تحویل بسته به شهر شما متغیر است. برای جزئیات با پشتیبانی تماس بگیرید."
  if (/(گارانتی|ضمانت|خدمات|تعویض)/.test(q))
    return "کلیه محصولات دارای گارانتی معتبر هستند. در صورت بروز مشکل، از طریق بخش پشتیبانی پیگیری فرمایید."
  if (/(تماس|تلفن|شماره|ایمیل|آدرس)/.test(q))
    return "می‌توانید از طریق بخش «تماس با ما» با کارشناسان ما در ارتباط باشید."
  if (/(مرجوع|برگشت|استرداد|پس‌فروش)/.test(q))
    return "امکان مرجوعی و استرداد وجه طبق قوانین فروشگاه میسر است. برای ثبت درخواست با پشتیبانی تماس بگیرید."
  if (/(ساعت|کاری|باز)/.test(q))
    return "ساعات کاری فروشگاه در بخش «تماس با ما» درج شده است. برای هماهنگی دقیق‌تر با ما تماس بگیرید."
  return "سلام! چطور می‌توانم کمک کنم؟ سوالات خود را درباره محصولات، قیمت، ارسال و گارانتی بپرسید."
}
