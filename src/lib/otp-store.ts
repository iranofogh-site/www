// Server-side OTP store for phone-based login via Bale.
// In-memory with TTL; survives dev HMR via globalThis.

interface OtpEntry {
  code: string
  expiresAt: number
  attempts: number
}

interface RateEntry {
  lastSentAt: number
}

const OTP_TTL_MS = 2 * 60 * 1000 // 2 minutes
const RESEND_COOLDOWN_MS = 60 * 1000 // 60 seconds between sends
const MAX_ATTEMPTS = 5

const globalForOtp = globalThis as unknown as {
  __otpCodes?: Map<string, OtpEntry>
  __otpRate?: Map<string, RateEntry>
}

const codes = globalForOtp.__otpCodes ?? (globalForOtp.__otpCodes = new Map())
const rate = globalForOtp.__otpRate ?? (globalForOtp.__otpRate = new Map())

export type VerifyResult = "ok" | "invalid" | "expired" | "too-many" | "cooldown"

export function generateOtp(): string {
  // 5 digits to match the OTP input field in the login modal.
  return String(Math.floor(10000 + Math.random() * 90000))
}

export function createOtp(phone: string): string {
  const code = generateOtp()
  codes.set(phone, { code, expiresAt: Date.now() + OTP_TTL_MS, attempts: 0 })
  return code
}

export function canSend(phone: string): boolean {
  const entry = rate.get(phone)
  if (!entry) return true
  return Date.now() - entry.lastSentAt >= RESEND_COOLDOWN_MS
}

export function markSent(phone: string): void {
  rate.set(phone, { lastSentAt: Date.now() })
}

export function verifyOtpCode(phone: string, code: string): VerifyResult {
  const entry = codes.get(phone)
  if (!entry) return "invalid"

  if (Date.now() > entry.expiresAt) {
    codes.delete(phone)
    return "expired"
  }

  if (entry.attempts >= MAX_ATTEMPTS) {
    codes.delete(phone)
    return "too-many"
  }

  entry.attempts += 1

  if (entry.code !== code) return "invalid"

  codes.delete(phone)
  return "ok"
}
