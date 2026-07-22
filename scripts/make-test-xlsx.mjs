import * as XLSX from "xlsx"
import fs from "fs"

// ساخت فایل تست اکسل محصولات
const ws = XLSX.utils.aoa_to_sheet([
  ["نام محصول", "نام انگلیسی", "برند", "دسته‌بندی", "زیردسته", "قیمت (تومان)", "موجودی", "توضیح کوتاه"],
  ["تست محصول اکسل ۱", "Test Product 1", "Epson", "projector", "خانگی", "1000000", "5", "محصول تست"],
  ["تست محصول اکسل ۲", "Test Product 2", "Dahua", "security", "دام", "2000000", "3", "محصول تست دوم"],
])
const wb = XLSX.utils.book_new()
XLSX.utils.book_append_sheet(wb, ws, "محصولات")
const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" })
fs.writeFileSync("scripts/test-products.xlsx", buf)
console.log("فایل تست محصولات ساخته شد:", buf.length, "bytes")

// ساخت فایل تست اکسل وبلاگ
const ws2 = XLSX.utils.aoa_to_sheet([
  ["عنوان", "دسته‌بندی", "خلاصه", "متن کامل", "نویسنده", "تصاویر", "آموزشی"],
  ["مقاله تست اکسل", "ویدئو پروژکتور", "خلاصه تست", "متن کامل تست", "ادمین", "/images/blog/test.png", "بله"],
])
const wb2 = XLSX.utils.book_new()
XLSX.utils.book_append_sheet(wb2, ws2, "مقالات")
const buf2 = XLSX.write(wb2, { type: "buffer", bookType: "xlsx" })
fs.writeFileSync("scripts/test-blog.xlsx", buf2)
console.log("فایل تست وبلاگ ساخته شد:", buf2.length, "bytes")
