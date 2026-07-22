// ─── Pasargad Bank (بانک پاسارگاد) Payment Gateway ──────────────
// Pasargad's PEP (Pasargad Electronic Payment) REST API
// Docs: https://pep.shaparak.ir/

import type { PaymentRequest, PaymentResponse, PaymentVerifyRequest, PaymentVerifyResponse } from "./index"

const PASARGAD_TERMINAL_CODE = process.env.PASARGAD_TERMINAL_CODE || ""
const PASARGAD_MERCHANT_CODE = process.env.PASARGAD_MERCHANT_CODE || ""
const PASARGAD_PRIVATE_KEY = process.env.PASARGAD_PRIVATE_KEY || ""

const PASARGAD_API = "https://pep.shaparak.ir"
const PASARGAD_TOKEN_URL = `${PASARGAD_API}/Api/v1/Payment/Token`
const PASARGAD_PURCHASE_URL = "https://pep.shaparak.ir/purchase"
const PASARGAD_VERIFY_URL = `${PASARGAD_API}/Api/v1/Payment/VerifyPayment`

function signData(data: string): string {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const crypto = require("crypto")
  const signer = crypto.createSign("SHA256")
  signer.update(data)
  return signer.sign(PASARGAD_PRIVATE_KEY, "base64")
}

export async function requestPayment(req: PaymentRequest): Promise<PaymentResponse> {
  try {
    const timestamp = new Date().toISOString().slice(0, 19).replace(/[-:T]/g, "") + "000"
    const data = `#${PASARGAD_TERMINAL_CODE}#${req.orderId}#${req.amount}#`
    const sign = signData(data)

    const tokenResponse = await fetch(PASARGAD_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        TerminalCode: PASARGAD_TERMINAL_CODE,
        MerchantCode: PASARGAD_MERCHANT_CODE,
        Amount: req.amount,
        RedirectAddress: req.callbackUrl,
        InvoiceNumber: req.orderId,
        InvoiceDate: timestamp,
        Action: 100,
        Timestamp: timestamp,
        Sign: sign,
        Mobile: req.mobile || "",
        Email: req.email || "",
      }),
    })

    const data_res = await tokenResponse.json()

    if (data_res.IsSuccess && data_res.Token) {
      return {
        success: true,
        authority: data_res.Token,
        redirectUrl: `${PASARGAD_PURCHASE_URL}?Token=${data_res.Token}`,
        transactionId: data_res.Token,
      }
    }

    const errorMessages: Record<string, string> = {
      "-1": "اطلاعات ارسالی ناقص است", "-2": "IP نامعتبر",
      "-3": "کد ترمینال نامعتبر", "-4": "کد بازرگانی نامعتبر",
      "-5": "امضا نامعتبر", "-6": "زمان نامعتبر",
      "-7": "مبلغ نامعتبر", "-8": "شماره فاکتور تکراری",
      "-9": "خطا در دریافت توکن", "-10": "سرویس موقتاً در دسترس نیست",
    }
    return {
      success: false,
      error: errorMessages[String(data_res?.Result)] || data_res.Message || "خطای پاسارگاد",
    }
  } catch (error) {
    return { success: false, error: `خطا: ${error instanceof Error ? error.message : "خطای ناشناخته"}` }
  }
}

export async function verifyPayment(req: PaymentVerifyRequest): Promise<PaymentVerifyResponse> {
  try {
    const timestamp = new Date().toISOString().slice(0, 19).replace(/[-:T]/g, "") + "000"
    const data = `#${PASARGAD_TERMINAL_CODE}#${req.authority}#`
    const sign = signData(data)

    const verifyResponse = await fetch(PASARGAD_VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        TerminalCode: PASARGAD_TERMINAL_CODE,
        MerchantCode: PASARGAD_MERCHANT_CODE,
        InvoiceNumber: req.orderId,
        InvoiceDate: timestamp,
        Amount: req.amount,
        Token: req.authority,
        Sign: sign,
      }),
    })

    const data_res = await verifyResponse.json()

    if (data_res.IsSuccess && data_res.TransactionReferenceID) {
      return {
        success: true,
        refId: data_res.TransactionReferenceID,
        cardPan: data_res.CardNumber,
      }
    }

    return {
      success: false,
      message: data_res.Message || "خطا در تایید تراکنش پاسارگاد",
    }
  } catch (error) {
    return { success: false, message: `خطا: ${error instanceof Error ? error.message : "خطای ناشناخته"}` }
  }
}
