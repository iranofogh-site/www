import { test, expect } from "@playwright/test"

test("Deep dive - full body HTML and hydration check", async ({ page }) => {
  const errors: string[] = []
  const failedRequests: string[] = []

  const consoleMsgs: string[] = []

  page.on("pageerror", (err) => {
    errors.push(`PAGE ERROR: ${err.message}\n${err.stack || ""}`)
  })
  page.on("requestfailed", (req) => {
    failedRequests.push(`${req.method()} ${req.url()} - ${req.failure()?.errorText || "unknown"}`)
  })
  page.on("console", (msg) => {
    consoleMsgs.push(`${msg.type()}: ${msg.text()}`)
  })

  await page.goto("/category/mobile", { waitUntil: "networkidle" })
  
  // Wait for hydration - check every second for up to 10 seconds
  for (let i = 0; i < 10; i++) {
    await page.waitForTimeout(1000)
    const hasDialog = await page.evaluate(() => {
      return !!document.querySelector('[role="dialog"]')
    })
    console.log(`Second ${i + 1}: dialog in DOM = ${hasDialog}`)
    if (hasDialog) break
  }

  // Full HTML dump of body - find any dialog related content
  const bodyHTML = await page.evaluate(() => {
    return document.body.outerHTML.substring(0, 10000)
  })

  console.log("=== BODY HTML START ===")
  console.log(bodyHTML)
  console.log("=== BODY HTML END ===")

  // Check for specific modal-only text
  const bodyText = await page.evaluate(() => document.body.innerText)
  console.log("Body has 'کد تایید':", bodyText.includes("کد تایید"))
  console.log("Body has 'شماره تماس':", bodyText.includes("شماره تماس"))
  console.log("Body has 'پیام‌رسان':", bodyText.includes("پیام‌رسان"))
  console.log("Body has 'تغییر رمز':", bodyText.includes("تغییر رمز"))

  console.log("PAGE ERRORS:", JSON.stringify(errors, null, 2))
  console.log("FAILED REQUESTS:", JSON.stringify(failedRequests, null, 2))
  
  // Print console messages filtered for our debug markers
  const debugLogs = consoleMsgs.filter(m => m.includes("🔴") || m.includes("OtpLoginModal") || m.includes("otpLoginOpen"))
  console.log("DEBUG CONSOLE LOGS:", JSON.stringify(debugLogs, null, 2))
  console.log("ALL CONSOLE LOGS:", JSON.stringify(consoleMsgs.slice(0, 30), null, 2))

  // Check what JS chunks loaded
  const chunks = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('script[src]')).map(s => s.getAttribute('src')).filter(Boolean)
  })
  console.log("JS CHUNKS:", JSON.stringify(chunks, null, 2))

  // Take a screenshot for visual verification
  await page.screenshot({ path: "debug-screenshot.png", fullPage: true })
  console.log("Screenshot saved as debug-screenshot.png")
})
