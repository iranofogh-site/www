// ─── Mellat Bank (بانک ملت) Payment Gateway ─────────────────────
// Bank Mellat's Web Service-based payment gateway (Beh Pardakht)
// Docs: https://www.behpardakht.com/

import type { PaymentRequest, PaymentResponse, PaymentVerifyRequest, PaymentVerifyResponse } from "./index"

const MELLAT_TERMINAL_ID = process.env.MELLAT_TERMINAL_ID || ""
const MELLAT_USERNAME = process.env.MELLAT_USERNAME || ""
const MELLAT_PASSWORD = process.env.MELLAT_PASSWORD || ""

const MELLAT_WS = "https://bpm.shaparak.ir/pgwchannel/services/pgw?wsdl"
const MELLAT_PG = "https://bpm.shaparak.ir/pgwchannel/startpay.mellat"

export async function requestPayment(req: PaymentRequest): Promise<PaymentResponse> {
  try {
    const soapBody = `<?xml version="1.0" encoding="UTF-8"?>
      <soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
        <soap:Body>
          <bpPayRequest xmlns="http://interfaces.core.sw.bps.com/">
            <terminalId>${MELLAT_TERMINAL_ID}</terminalId>
            <userName>${MELLAT_USERNAME}</userName>
            <userPassword>${MELLAT_PASSWORD}</userPassword>
            <orderId>${req.orderId.replace(/[^0-9]/g, "").slice(-10)}</orderId>
            <amount>${req.amount}</amount>
            <localDate>${new Date().toISOString().slice(0, 10).replace(/-/g, "")}</localDate>
            <localTime>${new Date().toTimeString().slice(0, 8).replace(/:/g, "")}</localTime>
            <additionalData>${req.description || ""}</additionalData>
            <callBackUrl>${req.callbackUrl}</callBackUrl>
            <payerId>0</payerId>
          </bpPayRequest>
        </soap:Body>
      </soap:Envelope>`

    const response = await fetch(MELLAT_WS, {
      method: "POST",
      headers: { "Content-Type": "text/xml; charset=utf-8", SOAPAction: "" },
      body: soapBody,
    })

    const xmlText = await response.text()
    const match = xmlText.match(/<return>([^<]+)<\/return>/)
    const result = match?.[1] || ""

    const [resCode, authority] = result.split(",")

    if (resCode === "0" && authority) {
      return {
        success: true,
        authority,
        redirectUrl: `${MELLAT_PG}?RefId=${authority}`,
        transactionId: authority,
      }
    }

    const errorMessages: Record<string, string> = {
      "11": "شماره کارت نامعتبر", "12": "موجودی کافی نیست",
      "13": "رمز نادرست", "14": "تعداد دفعات وارد کردن رمز بیش از حد مجاز",
      "17": "کاربر از انجام تراکنش منصرف شد", "21": "اعتبار کارت ناکافی است",
      "32": "مقدار درخواستی از حد مجاز کمتر است",
      "45": "تراکنش قبلاً انجام شده است", "51": "سیستم پرداخت غیرفعال است",
    }
    return { success: false, error: errorMessages[resCode] || `خطای درگاه ملت: کد ${resCode || result}` }
  } catch (error) {
    return { success: false, error: `خطا: ${error instanceof Error ? error.message : "خطای ناشناخته"}` }
  }
}

export async function verifyPayment(req: PaymentVerifyRequest): Promise<PaymentVerifyResponse> {
  try {
    const orderId = req.orderId.replace(/[^0-9]/g, "").slice(-10)

    const verifyBody = `<?xml version="1.0" encoding="UTF-8"?>
      <soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
        <soap:Body>
          <bpVerifyRequest xmlns="http://interfaces.core.sw.bps.com/">
            <terminalId>${MELLAT_TERMINAL_ID}</terminalId>
            <userName>${MELLAT_USERNAME}</userName>
            <userPassword>${MELLAT_PASSWORD}</userPassword>
            <orderId>${orderId}</orderId>
            <saleOrderId>${orderId}</saleOrderId>
            <saleReferenceId>${req.authority}</saleReferenceId>
          </bpVerifyRequest>
        </soap:Body>
      </soap:Envelope>`

    const verifyRes = await fetch(MELLAT_WS, {
      method: "POST",
      headers: { "Content-Type": "text/xml; charset=utf-8", SOAPAction: "" },
      body: verifyBody,
    })

    const verifyText = await verifyRes.text()
    const verifyMatch = verifyText.match(/<return>([^<]+)<\/return>/)
    const verifyCode = verifyMatch?.[1] || ""

    if (verifyCode !== "0") {
      return { success: false, message: `خطای تایید: کد ${verifyCode}` }
    }

    // Settle the transaction
    const settleBody = soapBodyForSettle(orderId, req.authority)
    const settleRes = await fetch(MELLAT_WS, {
      method: "POST",
      headers: { "Content-Type": "text/xml; charset=utf-8", SOAPAction: "" },
      body: settleBody,
    })

    const settleText = await settleRes.text()
    const settleMatch = settleText.match(/<return>([^<]+)<\/return>/)
    if (settleMatch?.[1] !== "0") {
      return { success: false, message: `خطای تسویه: کد ${settleMatch?.[1] || "ناشناخته"}` }
    }

    return { success: true, refId: req.authority }
  } catch (error) {
    return { success: false, message: `خطا: ${error instanceof Error ? error.message : "خطای ناشناخته"}` }
  }
}

function soapBodyForSettle(orderId: string, refId: string): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
    <soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
      <soap:Body>
        <bpSettleRequest xmlns="http://interfaces.core.sw.bps.com/">
          <terminalId>${MELLAT_TERMINAL_ID}</terminalId>
          <userName>${MELLAT_USERNAME}</userName>
          <userPassword>${MELLAT_PASSWORD}</userPassword>
          <orderId>${orderId}</orderId>
          <saleOrderId>${orderId}</saleOrderId>
          <saleReferenceId>${refId}</saleReferenceId>
        </bpSettleRequest>
      </soap:Body>
    </soap:Envelope>`
}

export async function inquiryPayment(authority: string): Promise<{ status: string; message: string }> {
  try {
    const inquiryBody = `<?xml version="1.0" encoding="UTF-8"?>
      <soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
        <soap:Body>
          <bpInquiryRequest xmlns="http://interfaces.core.sw.bps.com/">
            <terminalId>${MELLAT_TERMINAL_ID}</terminalId>
            <userName>${MELLAT_USERNAME}</userName>
            <userPassword>${MELLAT_PASSWORD}</userPassword>
            <orderId>${authority.slice(-10)}</orderId>
            <saleOrderId>${authority.slice(-10)}</saleOrderId>
            <saleReferenceId>${authority}</saleReferenceId>
          </bpInquiryRequest>
        </soap:Body>
      </soap:Envelope>`
    const res = await fetch(MELLAT_WS, {
      method: "POST",
      headers: { "Content-Type": "text/xml; charset=utf-8", SOAPAction: "" },
      body: inquiryBody,
    })
    const xml = await res.text()
    const match = xml.match(/<return>([^<]+)<\/return>/)
    const code = match?.[1] || "-1"
    return { status: code === "0" ? "verified" : "failed", message: `کد ${code}` }
  } catch {
    return { status: "error", message: "خطا در استعلام تراکنش" }
  }
}
