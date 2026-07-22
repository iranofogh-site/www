import { NextResponse } from "next/server"
import { writeFile, readFile } from "fs/promises"
import path from "path"

const DATA_FILE = path.join(process.cwd(), "data", "newsletter-subscribers.json")

export async function POST(request: Request) {
  try {
    const { email, name } = await request.json()
    if (!email) {
      return NextResponse.json({ error: "ایمیل الزامی است" }, { status: 400 })
    }

    let subs: { id: string; email: string; name: string; subscribedAt: string; status: string; unsubscribedAt?: string }[] = []
    try {
      const data = await readFile(DATA_FILE, "utf-8")
      subs = JSON.parse(data)
    } catch { /* new file */ }

    const exists = subs.find((s) => s.email.toLowerCase() === email.toLowerCase())
    if (exists) {
      if (exists.status === "unsubscribed") {
        exists.status = "active"
        exists.unsubscribedAt = undefined
        await writeFile(DATA_FILE, JSON.stringify(subs, null, 2))
        return NextResponse.json({ success: true, message: "اشتراک شما مجدداً فعال شد" })
      }
      return NextResponse.json({ success: true, message: "شما قبلاً عضو خبرنامه شده‌اید" })
    }

    const newSub = {
      id: `sub-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
      email,
      name: name || "",
      subscribedAt: new Date().toISOString(),
      status: "active",
    }
    subs.push(newSub)
    await writeFile(DATA_FILE, JSON.stringify(subs, null, 2))
    return NextResponse.json({ success: true, message: "عضویت شما در خبرنامه با موفقیت ثبت شد" })
  } catch {
    return NextResponse.json({ error: "خطا در ثبت عضویت" }, { status: 500 })
  }
}
