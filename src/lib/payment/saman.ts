// ─── Saman Bank (بانک سامان) Payment Gateway ─────────────────────
// Saman's SEP (Saman Electronic Payment) REST API integration
// Docs: https://sep.shaparak.ir/

import type { PaymentRequest, PaymentResponse, PaymentVerifyRequest, PaymentVerifyResponse } from "./index"

const SAMAN_MERCHANT_ID = process.env.SAMAN_MERCHANT_ID || ""

const SAMAN_REQUEST_URL = "https://sep.shaparak.ir/OnlineSandBox/TokenPayment/TokenPayment.htm"
const SAMAN_VERIFY_URL = "https://sep.shaparak.ir/VerifyTxnRandomSessionkey/op?wsdl"

export async function requestPayment(req: PaymentRequest): Promise<PaymentResponse> {
  try {
    const tokenResponse = await fetch(SAMAN_REQUEST_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "token",
        TerminalNumber: SAMAN_MERCHANT_ID,
        Amount: req.amount,
        ResNum: req.orderId,
        RedirectURL: req.callbackUrl,
        CellNumber: req.mobile || "",
        Email: req.email || "",
        Description: req.description || "",
      }),
    })

    const data = await tokenResponse.json()

    if (data.status === 1 && data.token) {
      return {
        success: true,
        authority: data.token,
        redirectUrl: `${SAMAN_REQUEST_URL}?token=${data.token}`,
        transactionId: data.token,
      }
    }

    const errorMessages: Record<string, string> = {
      "-1": "مقدار درخواست نامعتبر", "-2": "کد پذیرنده نامعتبر",
      "-3": "توکن نامعتبر", "-4": "خطا در پردازش درخواست",
      "-5": "IP نامعتبر", "-6": "اطلاعات ناقص",
    }
    return { success: false, error: errorMessages[String(data.status)] || `خطای سامان: کد ${data.status}` }
  } catch (error) {
    return { success: false, error: `خطا: ${error instanceof Error ? error.message : "خطای ناشناخته"}` }
  }
}

export async function verifyPayment(req: PaymentVerifyRequest): Promise<PaymentVerifyResponse> {
  try {
    const verifyResponse = await fetch(SAMAN_VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "text/xml; charset=utf-8", SOAPAction: "" },
      body: `<?xml version="1.0" encoding="UTF-8"?>
        <soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
          <soap:Body>
            <verifyTransaction xmlns="http://sep.ir">
              <string_1>${SAMAN_MERCHANT_ID}</string_1>
              <string_2>${req.authority}</string_2>
            </verifyTransaction>
          </soap:Body>
        </soap:Envelope>`,
    })

    const xmlText = await verifyResponse.text()
    const match = xmlText.match(/<return>([^<]+)<\/return>/)
    const result = match?.[1] || ""

    // If result is a positive number (amount), transaction is verified
    const amount = Number.parseInt(result)
    if (!Number.isNaN(amount) && amount > 0) {
      return { success: true, refId: req.authority }
    }

    return { success: false, message: `خطای تایید سامان: کد ${result || "نامشخص"}` }
  } catch (error) {
    return { success: false, message: `خطا: ${error instanceof Error ? error.message : "خطای ناشناخته"}` }
  }
}
