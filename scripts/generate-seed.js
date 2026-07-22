// scripts/generate-seed.js
// Generates supabase/seed.sql from data/products.json

const fs = require("fs");
const path = require("path");

const productsRaw = JSON.parse(
  fs.readFileSync(path.join(__dirname, "..", "data", "products.json"), "utf-8")
);
const products = productsRaw.products || productsRaw;

const blogs = [
  {
    id: "blog-1",
    slug: "راهنمای-خرید-ویدئو-پروژکتور",
    title: "راهنمای جامع خرید ویدئو پروژکتور",
    excerpt: "در این مقاله تمام نکات مهم برای خرید یک ویدئو پروژکتور مناسب را بررسی می‌کنیم",
    content: "<h2>نکات مهم در خرید ویدئو پروژکتور</h2><p>خرید ویدئو پروژکتور نیازمند توجه به فاکتورهای مهمی است...</p>",
    category: "راهنما",
    author: "تیم ایران افق",
    author_role: "کارشناس فنی",
    date: "1404/04/15",
    read_time: 8,
    icon: "Video",
    color: "from-purple-500 to-pink-600",
    tags: ["ویدئو پروژکتور", "راهنمای خرید", "پروژکتور"],
    is_educational: true,
    is_downloadable: false,
  },
  {
    id: "blog-2",
    slug: "راهنمای-نصب-دوربین-مداربسته",
    title: "راهنمای کامل نصب دوربین مداربسته",
    excerpt: "آموزش گام به گام نصب دوربین مداربسته برای منزل و محل کار",
    content: "<h2>مراحل نصب دوربین مداربسته</h2><p>در این مقاله مراحل نصب دوربین مداربسته را به صورت کامل توضیح می‌دهیم...</p>",
    category: "آموزش",
    author: "تیم ایران افق",
    author_role: "کارشناس امنیت",
    date: "1404/04/10",
    read_time: 12,
    icon: "Shield",
    color: "from-blue-500 to-cyan-600",
    tags: ["دوربین مداربسته", "نصب", "امنیت", "آموزش"],
    is_educational: true,
    is_downloadable: true,
  },
];

function escape(val) {
  if (val === null || val === undefined) return "NULL";
  if (typeof val === "number") return val;
  if (typeof val === "boolean") return val ? "true" : "false";
  return `'${String(val).replace(/'/g, "''")}'`;
}

function toPgArray(arr) {
  if (!arr || arr.length === 0) return "'{}'";
  const items = arr
    .map((s) => String(s).replace(/'/g, "''"))
    .map((s) => `"${s}"`)
    .join(",");
  return `'{${items}}'::text[]`;
}

function toJsonb(arr) {
  return `'${JSON.stringify(arr).replace(/'/g, "''")}'::jsonb`;
}

let sql = `-- =============================================
-- Seed data for Iran Ofogh store
-- Generated from data/products.json
-- =============================================

-- Disable triggers temporarily for bulk insert
SET session_replication_role = 'replica';

-- =============================================
-- Products
-- =============================================

INSERT INTO products (id, slug, name, name_en, brand, category, sub_category, price_toman, old_price_toman, rating, review_count, stock, badge, short_desc, features, specs, tags, image, best_seller, is_new, featured, flash_sale, description, cost_price) VALUES
`;

const rows = products.map((p) => {
  const features = toPgArray(p.features || []);
  const specs = toJsonb(p.specs || []);
  const tags = toPgArray(p.tags || []);
  const oldPrice = p.oldPrice ?? p.old_price_toman ?? "NULL";
  const costPrice = p.costPrice ?? p.cost_price ?? "NULL";
  const desc = p.description ?? "";

  return `(${[
    escape(p.id),
    escape(p.slug),
    escape(p.name),
    escape(p.nameEn || ""),
    escape(p.brand || ""),
    escape(p.category),
    escape(p.subCategory || ""),
    escape(p.price),
    oldPrice,
    escape(p.rating ?? 4.5),
    escape(p.reviewCount ?? 0),
    escape(p.stock ?? 0),
    escape(p.badge || null),
    escape(p.shortDesc || ""),
    features.replace(/^'(.*)'::text\[\]$/, "'$1'::text[]"),
    specs,
    tags.replace(/^'(.*)'::text\[\]$/, "'$1'::text[]"),
    escape(p.image || null),
    p.bestSeller ? "true" : "false",
    p.isNew ? "true" : "false",
    p.featured ? "true" : "false",
    p.flashSale ? "true" : "false",
    escape(desc),
    costPrice,
  ].join(", ")})\n`;
});

// Add ON CONFLICT for idempotency
sql += rows.join(",\n");
sql += `ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug,
  name = EXCLUDED.name,
  name_en = EXCLUDED.name_en,
  brand = EXCLUDED.brand,
  category = EXCLUDED.category,
  sub_category = EXCLUDED.sub_category,
  price_toman = EXCLUDED.price_toman,
  old_price_toman = EXCLUDED.old_price_toman,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  stock = EXCLUDED.stock,
  badge = EXCLUDED.badge,
  short_desc = EXCLUDED.short_desc,
  features = EXCLUDED.features,
  specs = EXCLUDED.specs,
  tags = EXCLUDED.tags,
  image = EXCLUDED.image,
  best_seller = EXCLUDED.best_seller,
  is_new = EXCLUDED.is_new,
  featured = EXCLUDED.featured,
  flash_sale = EXCLUDED.flash_sale,
  description = EXCLUDED.description,
  cost_price = EXCLUDED.cost_price,
  updated_at = now();

-- =============================================
-- Blogs
-- =============================================

INSERT INTO blogs (id, slug, title, excerpt, content, category, author, author_role, date, read_time, icon, color, tags, is_educational, is_downloadable) VALUES
`;

const blogRows = blogs.map((b) => {
  const tags = toPgArray(b.tags);
  return `(${[
    escape(b.id),
    escape(b.slug),
    escape(b.title),
    escape(b.excerpt),
    escape(b.content),
    escape(b.category),
    escape(b.author),
    escape(b.author_role),
    escape(b.date),
    b.read_time,
    escape(b.icon),
    escape(b.color),
    tags.replace(/^'(.*)'::text\[\]$/, "'$1'::text[]"),
    b.is_educational ? "true" : "false",
    b.is_downloadable ? "true" : "false",
  ].join(", ")})\n`;
});

sql += blogRows.join(",\n");
sql += `ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug,
  title = EXCLUDED.title,
  excerpt = EXCLUDED.excerpt,
  content = EXCLUDED.content,
  category = EXCLUDED.category,
  author = EXCLUDED.author,
  author_role = EXCLUDED.author_role,
  date = EXCLUDED.date,
  read_time = EXCLUDED.read_time,
  icon = EXCLUDED.icon,
  color = EXCLUDED.color,
  tags = EXCLUDED.tags,
  is_educational = EXCLUDED.is_educational,
  is_downloadable = EXCLUDED.is_downloadable,
  updated_at = now();

-- =============================================
-- Site Content
-- =============================================

INSERT INTO site_content (key, value) VALUES
  ('site_name', 'ایران افق | Iran Ofogh'),
  ('site_description', 'فروشگاه تخصصی ویدئو پروژکتور، دوربین مداربسته، برق خورشیدی و قطعات کامپیوتر'),
  ('site_keywords', 'ویدئو پروژکتور, دوربین مداربسته, برق خورشیدی, قطعات کامپیوتر, ایران افق'),
  ('contact_phone', '026-91300858'),
  ('contact_mobile', '0913-008-5800'),
  ('contact_address', 'کرج، گلشهر، بلوار精明'),
  ('contact_email', 'info@iranofogh.site'),
  ('working_hours', 'شنبه تا چهارشنبه ۹:۰۰ تا ۲۱:۰۰'),
  ('about_text', 'ایران افق یک فروشگاه تخصصی در زمینه فروش ویدئو پروژکتور، دوربین مداربسته، تجهیزات برق خورشیدی و قطعات کامپیوتر است')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now();

-- =============================================
-- Shipping Methods
-- =============================================

INSERT INTO shipping_methods (id, name, cost, free_threshold, estimated_days, active) VALUES
  ('express', 'ارسال اکسپرس', 250000, 10000000, '۱ تا ۲ روز کاری', true),
  ('normal', 'ارسال عادی', 120000, 5000000, '۳ تا ۵ روز کاری', true),
  ('free', 'ارسال رایگان', 0, 0, '۵ تا ۷ روز کاری', true)
ON CONFLICT (id) DO NOTHING;

-- =============================================
-- Discount Codes
-- =============================================

INSERT INTO discounts (id, code, type, value, min_purchase, usage_limit, used_count, active) VALUES
  ('welcome10', 'WELCOME10', 'percent', 10, 1000000, 100, 0, true),
  ('summer1404', 'SUMMER1404', 'percent', 15, 2000000, 50, 0, true),
  ('freeship', 'FREESHIP', 'percent', 100, 3000000, 30, 0, true)
ON CONFLICT (id) DO NOTHING;

-- =============================================
-- Re-enable triggers
-- =============================================

SET session_replication_role = 'origin';

-- Note: products.id is TEXT (UUID), not SERIAL, so no sequence reset needed.
`;

fs.writeFileSync(
  path.join(__dirname, "..", "supabase", "seed.sql"),
  sql,
  "utf-8"
);
console.log("✅ supabase/seed.sql generated successfully!");
