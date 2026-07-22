// Bale "Safir" (سفیر) messaging client.
// Docs: https://safir.bale.ai/api/v3/send_message
// Used to deliver OTP codes and text notifications over Bale messenger.

const BALE_API_BASE = "https://safir.bale.ai/api/v3"
const SEND_URL = `${BALE_API_BASE}/send_message`

const API_ACCESS_KEY = process.env.BALE_API_ACCESS_KEY || ""
const DEFAULT_BOT_ID = process.env.BALE_BOT_ID ? Number(process.env.BALE_BOT_ID) : 0

export interface BaleSendResult {
  ok: boolean
  messageId?: string
  error?: string
}

// Normalize an Iranian phone number to the Bale-required format: "98" + 10 digits.
// Accepts 09xxxx, +989xxxx, 0098..., 98..., or 9xxxx. Returns null if invalid.
export function normalizeIranPhone(input: string): string | null {
  if (!input) return null
  let p = input.replace(/[^\d+]/g, "")
  if (p.startsWith("+")) p = p.slice(1)
  if (p.startsWith("00")) p = p.slice(2)
  if (p.startsWith("0")) p = "98" + p.slice(1)
  if (!p.startsWith("98")) p = "98" + p
  return /^98\d{10}$/.test(p) ? p : null
}

function randomRequestId(): string {
  // Bale requires a unique request_id per send; use a UUID v4 to guarantee uniqueness.
  const cryptoObj = (globalThis as any).crypto
  if (cryptoObj?.randomUUID) return cryptoObj.randomUUID()
  return (
    Date.now().toString(36) + Math.random().toString(36).slice(2, 10)
  )
}

async function postToBale(
  botId: number,
  phoneNumber: string,
  messageData: Record<string, unknown>,
): Promise<BaleSendResult> {
  const body = {
    request_id: randomRequestId(),
    bot_id: botId,
    phone_number: phoneNumber,
    message_data: messageData,
  }

  // Dev fallback: when no API key is configured (and not in production), log the
  // payload server-side so the OTP flow can be tested locally without Bale creds.
  if (!API_ACCESS_KEY && process.env.NODE_ENV !== "production") {
    console.info("[Bale:dev] would send to", phoneNumber, JSON.stringify(body))
    return { ok: true, messageId: "dev-" + randomRequestId() }
  }

  if (!API_ACCESS_KEY) {
    return { ok: false, error: "سرویس پیام‌رسان پیکربندی نشده است" }
  }

  try {
    const res = await fetch(SEND_URL, {
      method: "POST",
      headers: {
        "api-access-key": API_ACCESS_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    })

    const data = (await res.json().catch(() => ({}))) as {
      message_id?: string
      error_data?: { phone_number?: string; code?: number; description?: string }[]
    }

    if (!res.ok || (data.error_data && data.error_data.length > 0)) {
      const desc = data.error_data?.[0]?.description || `HTTP ${res.status}`
      return { ok: false, error: desc }
    }

    return { ok: true, messageId: data.message_id }
  } catch (err) {
    console.error("[Bale] send failed:", err)
    return { ok: false, error: "خطا در ارتباط با سرویس پیام‌رسان" }
  }
}

// Send a plain text message.
export async function sendBaleTextMessage(params: {
  phoneNumber: string
  text: string
  botId?: number
}): Promise<BaleSendResult> {
  const botId = params.botId ?? DEFAULT_BOT_ID
  return postToBale(botId, params.phoneNumber, {
    message: { text: params.text },
  })
}

// Send a one-time-password (OTP) message via Bale's dedicated OTP channel.
export async function sendBaleOtp(params: {
  phoneNumber: string
  otp: string
  botId?: number
}): Promise<BaleSendResult> {
  const botId = params.botId ?? DEFAULT_BOT_ID
  return postToBale(botId, params.phoneNumber, {
    otp_message: { otp: params.otp },
  })
}
