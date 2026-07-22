// اسکریپت: نسبت دادن تصاویر واقعی به مقالات وبلاگ با تنوع بالا
// اجرا: node scripts/assign-blog-images.mjs

import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, "..")

// 1) جمع‌آوری تصاویر از فولدرهای blog و vblog
const IMG_DIRS = ["blog", "vblog"]
const exts = [".png", ".jpg", ".jpeg", ".webp", ".svg", ".avif"]

const allImages = []
for (const dir of IMG_DIRS) {
  const full = path.join(root, "public", "images", dir)
  if (!fs.existsSync(full)) continue
  for (const f of fs.readdirSync(full)) {
    if (exts.includes(path.extname(f).toLowerCase())) {
      allImages.push(`/images/${dir}/${f}`)
    }
  }
}

// 2) کلمات کلیدی از نام فایل
function keywordsFromName(name) {
  const lower = name.toLowerCase()
  const kws = []
  const map = {
    projector: ["projector", "projection", "پروژکتور", "epson", "benq", "optoma", "viewsonic", "ls5", "ls9", "pj", "beam", "نمایش", "lifestyle"],
    camera: ["camera", "cctv", "دوربین", "surveillance", "dahua", "hikvision", "ip-cam", "نظارت", "امنیت"],
    solar: ["solar", "خورشید", "پنل", "panel", "inverter", "اینورتر", "انرژی"],
    pc: ["pc", "cpu", "gpu", "ram", "مادربرد", "پردازنده", "کامپیوتر", "gaming", "گیم", "لپتاپ", "لپ‌تاپ"],
    network: ["network", "router", "4g", "5g", "wifi", "وای‌فای", "اینترنت", "apn", "sim", "esim", "روتر", "شبکه", "antenna", "آنتن"],
    tv: ["tv", "smart", "تلویزیون", "اندروید", "android", "nexigo", "led", "oled"],
    receiver: ["satellite", "ماهواره", "tivùsat", "tivusat", "gift", "هدیه", "receiver", "گیرنده"],
  }
  for (const [cat, words] of Object.entries(map)) {
    if (words.some((w) => lower.includes(w))) kws.push(cat)
  }
  return kws
}

// ایندکس تصاویر بر اساس کلمه کلیدی
const imgByKeyword = {}
for (const img of allImages) {
  const name = path.basename(img)
  for (const kw of keywordsFromName(name)) {
    if (!imgByKeyword[kw]) imgByKeyword[kw] = []
    imgByKeyword[kw].push(img)
  }
}

function categoryToKeyword(cat) {
  const c = cat.toLowerCase()
  if (c.includes("پروژکتور") || c.includes("ویدئو")) return ["projector"]
  if (c.includes("دوربین") || c.includes("مداربسته") || c.includes("امنیت")) return ["camera"]
  if (c.includes("خورشیدی") || c.includes("برق خورشیدی") || c.includes("انرژی")) return ["solar"]
  if (c.includes("کامپیوتر") || c.includes("قطعات")) return ["pc"]
  if (c.includes("شبکه") || c.includes("گیرنده") || c.includes("لوازم جانبی")) return ["network", "receiver"]
  if (c.includes("تلویزیون") || c.includes("گیرنده")) return ["tv", "receiver"]
  return []
}

// 3) پردازش بلوک‌های مقاله
const blogPath = path.join(root, "src", "data", "blog.ts")
let content = fs.readFileSync(blogPath, "utf-8")

const blockRegex = /\{\r?\n\s*id:\s*"[^"]+"[\s\S]*?\r?\n\s*(images:\s*(\[[\s\S]*?\]|Array\.from\([^\r\n]*\))(,?))?\r?\n\s*\}/g

let index = 0
let assigned = 0
let added = 0
let fallback = 0

content = content.replace(blockRegex, (match) => {
  const catMatch = match.match(/category:\s*"([^"]+)"/)
  const slugMatch = match.match(/slug:\s*"([^"]+)"/)
  const category = catMatch ? catMatch[1] : ""
  const slug = slugMatch ? slugMatch[1] : ""

  const kws = categoryToKeyword(category)
  const slugLower = slug.toLowerCase()
  if (slugLower.includes("projector") || slugLower.includes("پروژکتور")) kws.push("projector")
  if (slugLower.includes("camera") || slugLower.includes("cctv") || slugLower.includes("دوربین")) kws.push("camera")
  if (slugLower.includes("solar") || slugLower.includes("خورشید")) kws.push("solar")
  if (slugLower.includes("pc") || slugLower.includes("gaming") || slugLower.includes("گیم")) kws.push("pc")
  if (slugLower.includes("wifi") || slugLower.includes("4g") || slugLower.includes("5g") || slugLower.includes("network") || slugLower.includes("apn")) kws.push("network")
  if (slugLower.includes("tv") || slugLower.includes("tivu")) kws.push("tv", "receiver")

  // جمع‌آوری تصاویر مرتبط
  const related = []
  const seen = new Set()
  for (const kw of kws) {
    for (const img of imgByKeyword[kw] || []) {
      if (!seen.has(img)) {
        seen.add(img)
        related.push(img)
      }
    }
  }

  // انتخاب 6 تصویر با چرخش (rotation) بر اساس index مقاله
  // اولویت: تصاویر مرتبط، بعد بقیه استخر به صورت چرخشی
  let chosen = []
  const PER_ARTICLE = 6

  if (related.length >= PER_ARTICLE) {
    // برش چرخشی از تصاویر مرتبط
    const start = (index * PER_ARTICLE) % related.length
    for (let i = 0; i < PER_ARTICLE; i++) {
      chosen.push(related[(start + i) % related.length])
    }
    assigned++
  } else {
    // ترکیب مرتبط + چرخشی از کل استخر
    const pool = related.concat(allImages.filter((i) => !seen.has(i)))
    const start = (index * PER_ARTICLE) % pool.length
    for (let i = 0; i < PER_ARTICLE; i++) {
      chosen.push(pool[(start + i) % pool.length])
    }
    if (related.length > 0) assigned++
    else fallback++
  }

  index++

  const newImages = "[\n" + chosen.map((i) => `      "${i}",`).join("\n") + "\n    ]"

  // اگر بلوک images نداشت، اضافه کن؛ otherwise جایگزین کن
  if (match.includes("images:")) {
    return match.replace(/images:\s*(\[[\s\S]*?\]|Array\.from\([^\r\n]*\))(,?)/, `images: ${newImages}`)
  } else {
    // اضافه کردن images قبل از }
    return match.replace(/(\r?\n\s*\})/, `\n    images: ${newImages}$1`)
  }
})

fs.writeFileSync(blogPath, content, "utf-8")

console.log(`تعداد کل تصاویر: ${allImages.length}`)
console.log(`مقالات با تصویر مرتبط (چرخشی): ${assigned}`)
console.log(`مقالات با تصویر فالبک: ${fallback}`)
console.log(`فایل بروزرسانی شد`)
