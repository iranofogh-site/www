import fs from "fs"
import path from "path"
import crypto from "crypto"

// Standalone (Supabase-free) page store backed by a JSON file.
// Used by the admin panel to manage site pages (About, Contact, Terms, ...).

const DATA_DIR = path.join(process.cwd(), "data")
const PAGES_FILE = path.join(DATA_DIR, "pages.json")

export type PageStatus = "published" | "draft"

export interface SitePage {
  id: string
  slug: string
  title: string
  content: string
  status: PageStatus
  showInMenu: boolean
  menuOrder: number
  metaTitle: string
  metaDescription: string
  createdAt: string
  updatedAt: string
}

const SEED_PAGES: SitePage[] = [
  {
    id: crypto.randomUUID(),
    slug: "about",
    title: "درباره ما",
    content: `<h2>درباره ایران افق</h2>
<p>ایران افق با هدف ارائه تجهیزات فناوری با کیفیت و قیمت مناسب، از جمله ویدئو پروژکتور، دوربین مداربسته، برق خورشیدی و قطعات کامپیوتر فعالیت می‌کند.</p>
<h2>چرا ایران افق؟</h2>
<ul>
<li>گارانتی رسمی تمامی محصولات</li>
<li>قیمت‌گذاری منصفانه</li>
<li>تحویل سریع در تمام ایران</li>
<li>پشتیبانی فنی حرفه‌ای پس از فروش</li>
<li>مشاوره رایگان قبل از خرید</li>
</ul>`,
    status: "published",
    showInMenu: true,
    menuOrder: 1,
    metaTitle: "درباره ما | ایران افق",
    metaDescription: "درباره فروشگاه ایران افق - تخصص در ویدئو پروژکتور، دوربین مداربسته، برق خورشیدی و قطعات کامپیوتر",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    slug: "contact",
    title: "تماس با ما",
    content: `<h2>راه‌های ارتباطی</h2>
<p>برای مشاوره، ثبت سفارش و هرگونه سوال با ما در تماس باشید.</p>
<h2>آدرس</h2>
<p>تهران، خیابان آزادی، پلاک ۱۲۳</p>
<h2>ساعات کاری</h2>
<p>شنبه تا پنجشنبه ۹ صبح تا ۱۸</p>`,
    status: "published",
    showInMenu: true,
    menuOrder: 2,
    metaTitle: "تماس با ما | ایران افق",
    metaDescription: "راه‌های ارتباطی با ایران افق - تلفن، ایمیل، آدرس و شبکه‌های اجتماعی",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    slug: "privacy",
    title: "حریم خصوصی",
    content: `<h2>حریم خصوصی کاربران</h2>
<p>ایران افق متعهد به حفظ حریم خصوصی کاربران خود است. اطلاعات شخصی شما فقط برای پردازش سفارشات و بهبود خدمات استفاده می‌شود و بدون رضایت شما در اختیار شخص ثالث قرار نمی‌گیرد.</p>
<h2>اطلاعات جمع‌آوری شده</h2>
<ul>
<li>نام و نام خانوادگی</li>
<li>شماره تماس و آدرس ایمیل</li>
<li>آدرس جهت ارسال سفارش</li>
</ul>`,
    status: "published",
    showInMenu: false,
    menuOrder: 10,
    metaTitle: "حریم خصوصی | ایران افق",
    metaDescription: "قوانین حریم خصوصی ایران افق",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    slug: "terms",
    title: "قوانین و مقررات",
    content: `<h2>قوانین و مقررات استفاده از سایت</h2>
<p>استفاده از سایت ایران افق به معنای پذیرش قوانین زیر است.</p>
<h2>ثبت سفارش</h2>
<p>با ثبت سفارش، کاربر تأیید می‌کند که اطلاعات وارد شده صحیح است. ایران افق حق لغو سفارشات مشکوک را دارد.</p>
<h2>بازگشت کالا</h2>
<p>طبق قانون تجارت الکترونیک، مشتری تا ۷ روز فرصت بازگشت کالا را دارد.</p>`,
    status: "published",
    showInMenu: false,
    menuOrder: 11,
    metaTitle: "قوانین و مقررات | ایران افق",
    metaDescription: "قوانین و مقررات استفاده از سایت ایران افق",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
]

function writeEmptySeed(): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
  fs.writeFileSync(
    PAGES_FILE,
    JSON.stringify({ pages: SEED_PAGES.map((p) => ({ ...p, id: crypto.randomUUID() })) }, null, 2),
    "utf-8",
  )
}

function ensureFile(): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
  if (!fs.existsSync(PAGES_FILE)) {
    writeEmptySeed()
    return
  }
  try {
    const raw = fs.readFileSync(PAGES_FILE, "utf-8")
    const parsed = JSON.parse(raw)
    const pages = Array.isArray(parsed.pages) ? parsed.pages : []
    if (!pages.length) writeEmptySeed()
  } catch {
    writeEmptySeed()
  }
}

function readAll(): SitePage[] {
  try {
    ensureFile()
    const raw = fs.readFileSync(PAGES_FILE, "utf-8")
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed.pages) ? parsed.pages : []
  } catch {
    return []
  }
}

function writeAll(pages: SitePage[]): void {
  ensureFile()
  fs.writeFileSync(PAGES_FILE, JSON.stringify({ pages }, null, 2), "utf-8")
}

export function slugify(input: string): string {
  const base = input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\-_ء-ی\s]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
  return base || `page-${crypto.randomUUID().slice(0, 6)}`
}

export function listPages(): SitePage[] {
  return readAll().sort((a, b) =>
    a.menuOrder === b.menuOrder
      ? (a.createdAt < b.createdAt ? -1 : 1)
      : a.menuOrder - b.menuOrder,
  )
}

export function getPageBySlug(slug: string): SitePage | undefined {
  return readAll().find((p) => p.slug === slug)
}

export function getPageById(id: string): SitePage | undefined {
  return readAll().find((p) => p.id === id)
}

export function createPage(data: Partial<SitePage>): { ok: boolean; page?: SitePage; error?: string } {
  const title = (data.title || "").trim()
  if (!title) return { ok: false, error: "عنوان صفحه الزامی است" }

  const slug = data.slug?.trim() ? slugify(data.slug) : slugify(title)
  const pages = readAll()
  if (pages.some((p) => p.slug === slug)) {
    return { ok: false, error: "اسلاگ تکراری است، نام دیگری انتخاب کنید" }
  }
  if (!/^[a-z0-9\-_ء-ی]+$/.test(slug)) {
    return { ok: false, error: "اسلاگ فقط می‌تواند شامل حروف، عدد، خط تیره و زیرخط باشد" }
  }

  const now = new Date().toISOString()
  const page: SitePage = {
    id: crypto.randomUUID(),
    slug,
    title,
    content: data.content || "",
    status: data.status === "draft" ? "draft" : "published",
    showInMenu: data.showInMenu ?? false,
    menuOrder: typeof data.menuOrder === "number" ? data.menuOrder : pages.length,
    metaTitle: data.metaTitle || "",
    metaDescription: data.metaDescription || "",
    createdAt: now,
    updatedAt: now,
  }
  pages.push(page)
  writeAll(pages)
  return { ok: true, page }
}

export function updatePage(
  id: string,
  data: Partial<SitePage>,
): { ok: boolean; page?: SitePage; error?: string } {
  const pages = readAll()
  const idx = pages.findIndex((p) => p.id === id)
  if (idx < 0) return { ok: false, error: "صفحه یافت نشد" }

  if (data.slug && data.slug.trim()) {
    const newSlug = slugify(data.slug)
    if (!/^[a-z0-9\-_ء-ی]+$/.test(newSlug)) {
      return { ok: false, error: "اسلاگ فقط می‌تواند شامل حروف، عدد، خط تیره و زیرخط باشد" }
    }
    if (pages.some((p) => p.slug === newSlug && p.id !== id)) {
      return { ok: false, error: "اسلاگ تکراری است" }
    }
    pages[idx].slug = newSlug
  }
  if (data.title !== undefined) pages[idx].title = data.title.trim()
  if (data.content !== undefined) pages[idx].content = data.content
  if (data.status !== undefined) pages[idx].status = data.status
  if (data.showInMenu !== undefined) pages[idx].showInMenu = data.showInMenu
  if (data.menuOrder !== undefined) pages[idx].menuOrder = data.menuOrder
  if (data.metaTitle !== undefined) pages[idx].metaTitle = data.metaTitle
  if (data.metaDescription !== undefined) pages[idx].metaDescription = data.metaDescription
  pages[idx].updatedAt = new Date().toISOString()
  writeAll(pages)
  return { ok: true, page: pages[idx] }
}

export function deletePage(id: string): boolean {
  const pages = readAll()
  const filtered = pages.filter((p) => p.id !== id)
  if (filtered.length === pages.length) return false
  writeAll(filtered)
  return true
}
