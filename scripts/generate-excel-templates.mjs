import * as XLSX from "xlsx"
import path from "path"
import { fileURLToPath } from "url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const outDir = path.resolve(__dirname, "../public/templates")
import fs from "fs"
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true })

// ============ Template محصولات ============
const productHeaders = [
  "نام محصول",
  "نام انگلیسی",
  "برند",
  "دسته‌بندی",
  "زیردسته",
  "قیمت (تومان)",
  "قیمت تمام‌شده",
  "قیمت قبلی",
  "موجودی",
  "نشان",
  "توضیح کوتاه",
  "توضیحات",
  "تصویر",
  "ویژگی‌ها",
  "مشخصات",
  "تگ‌ها",
  "پرفروش",
  "جدید",
  "ویژه",
  "حراج",
]

const productSample = [
  "ویدئو پروژکتور اپسون EB-X51",
  "Epson EB-X51",
  "Epson",
  "projector",
  "پروژکتور خانگی",
  "12500000",
  "10000000",
  "14000000",
  "15",
  "پرفروش",
  "پروژکتور روشن با رزولوشن XGA",
  "توضیحات کامل محصول در اینجا نوشته می‌شود",
  "/images/products/epson-x51.png",
  "رزولوشن XGA | روشنایی 3800 لومن | لامپ 6000 ساعت",
  "برند: اپسون | رزولوشن: XGA | روشنایی: 3800 لومن",
  "پروژکتور، اپسون، خانگی",
  "بله",
  "خیر",
  "بله",
  "خیر",
]

const productWs = XLSX.utils.aoa_to_sheet([productHeaders, productSample])
productWs["!cols"] = productHeaders.map(() => ({ wch: 18 }))
XLSX.utils.book_append_sheet(XLSX.utils.book_new(), productWs, "محصولات")
const productWb = XLSX.utils.book_new()
XLSX.utils.book_append_sheet(productWb, productWs, "محصولات")
fs.writeFileSync(path.join(outDir, "products-template.xlsx"), XLSX.write(productWb, { type: "buffer", bookType: "xlsx" }))

// ============ Template وبلاگ ============
const blogHeaders = [
  "عنوان",
  "دسته‌بندی",
  "خلاصه",
  "متن کامل",
  "نویسنده",
  "سمت نویسنده",
  "تاریخ",
  "زمان مطالعه",
  "آیکون",
  "رنگ",
  "تگ‌ها",
  "تصاویر",
  "آموزشی",
  "قابل دانلود",
]

const blogSample = [
  "راهنمای انتخاب پروژکتور مناسب",
  "ویدئو پروژکتور",
  "نکات کلیدی برای خرید پروژکتور",
  "متن کامل مقاله در اینجا نوشته می‌شود. می‌توانید چند پاراگراف بنویسید.",
  "مهندس رضا کریمی",
  "کارشناس پروژکتور",
  "۱۴۰۳/۰۸/۱۵",
  "8",
  "Projector",
  "from-amber-500 to-orange-600",
  "پروژکتور، راهنما، خرید",
  "/images/blog/example1.png, /images/blog/example2.png",
  "بله",
  "خیر",
]

const blogWs = XLSX.utils.aoa_to_sheet([blogHeaders, blogSample])
blogWs["!cols"] = blogHeaders.map(() => ({ wch: 18 }))
const blogWb = XLSX.utils.book_new()
XLSX.utils.book_append_sheet(blogWb, blogWs, "مقالات")
fs.writeFileSync(path.join(outDir, "blog-template.xlsx"), XLSX.write(blogWb, { type: "buffer", bookType: "xlsx" }))

console.log("فایل‌های نمونه ایجاد شدند:")
console.log("- public/templates/products-template.xlsx")
console.log("- public/templates/blog-template.xlsx")
