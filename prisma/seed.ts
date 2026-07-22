/**
 * Seed script — populates Product, SiteContent, LoyaltyTiers, Coupons, ShippingMethods.
 *
 * Run with: bun run prisma/seed.ts
 */
import { PrismaClient } from "@prisma/client"
import { products } from "../src/data/products"

const prisma = new PrismaClient()

const defaultContent: Record<string, string> = {
  hero_title_1: "ایران افق",
  hero_subtitle_1: "مرجع تخصصی پروژکتور، دوربین مداربسته، برق خورشیدی و قطعات کامپیوتر",
  hero_title_2: "برق خورشیدی پایدار",
  hero_subtitle_2: "پنل، اینورتر و باتری با گارانتی معتبر و راندمان بالا",
  hero_title_3: "دوربین مداربسته داهوا",
  hero_subtitle_3: "نصب و پشتیبانی حرفه‌ای دوربین‌های هوشمند داهوا",
  announcement: "ارسال رایگان برای سفارش‌های بالای ۵ میلیون تومان | پشتیبانی ۲۴ ساعته",
  about_title: "درباره ایران افق",
  about_text:
    "ایران افق با بیش از یک دهه تجربه در حوزه فناوری، ارائه‌دهنده تخصصی ویدئو پروژکتور، دوربین مداربسته داهوا، برق خورشیدی و قطعات کامپیوتر با گارانتی معتبر و پشتیبانی حرفه‌ای در سراسر کشور است.",
  footer_description:
    "ایران افق — همراه شما در دنیای فناوری. ارائه محصولات اصل با گارانتی و خدمات پس از فروش.",
}

const loyaltyTiers = [
  { name: "bronze", displayName: "برنزی", minPoints: 0, maxPoints: 999, discountPct: 0, cashbackRate: 10, freeShipping: false, priority: 1, icon: "🥉", color: "#CD7F32" },
  { name: "silver", displayName: "نقره‌ای", minPoints: 1000, maxPoints: 4999, discountPct: 3, cashbackRate: 15, freeShipping: false, priority: 2, icon: "🥈", color: "#C0C0C0" },
  { name: "gold", displayName: "طلایی", minPoints: 5000, maxPoints: 19999, discountPct: 5, cashbackRate: 20, freeShipping: true, priority: 3, icon: "🥇", color: "#FFD700" },
  { name: "diamond", displayName: "الماس", minPoints: 20000, maxPoints: 999999, discountPct: 10, cashbackRate: 30, freeShipping: true, priority: 4, icon: "💎", color: "#B9F2FF" },
]

const sampleCoupons = [
  { code: "WELCOME10", type: "percentage", value: 10, minAmount: 100000, maxUses: 500, perUser: 1, isActive: true },
  { code: "FREESHIP", type: "fixed", value: 50000, minAmount: 500000, maxUses: 200, perUser: 1, isActive: true },
  { code: "NOWRUZ1404", type: "percentage", value: 15, minAmount: 200000, maxUses: 1000, perUser: 2, isActive: true },
  { code: "VIP50", type: "percentage", value: 50, minAmount: 5000000, maxUses: 50, perUser: 1, isActive: true },
]

const shippingMethods = [
  { name: "پست پیشتاز", description: "ارسال با پست پیشتاز (۳-۵ روز کاری)", baseCost: 35000, freeMin: 5000000, costPerKg: 5000, estimatedDays: "۳-۵ روز", sortOrder: 1 },
  { name: "پیک موتوری", description: "ارسال با پیک در شهر تهران (۱-۲ روز)", baseCost: 80000, freeMin: 3000000, costPerKg: null, estimatedDays: "۱-۲ روز", sortOrder: 2 },
  { name: "باربری", description: "ارسال با باربری (۲-۴ روز کاری)", baseCost: 50000, freeMin: 10000000, costPerKg: 3000, estimatedDays: "۲-۴ روز", sortOrder: 3 },
  { name: "تحویل حضوری", description: "تحویل حضوری از انبار (تهران)", baseCost: 0, freeMin: null, costPerKg: null, estimatedDays: "همان روز", sortOrder: 4 },
]

async function main() {
  console.log("🌱 Seeding database...")

  // --- Admin ---
  console.log("→ Creating admin user...")
  await prisma.admin.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      password: "admin123",
      role: "super_admin",
    },
  })
  console.log("  Admin: admin / admin123")

  // --- Products ---
  console.log(`→ Upserting ${products.length} products...`)
  for (const p of products) {
    await prisma.product.upsert({
      where: { id: p.id },
      update: {
        name: p.name,
        nameEn: p.nameEn ?? "",
        brand: p.brand,
        category: p.category,
        subCategory: p.subCategory,
        price: p.price,
        oldPrice: p.oldPrice ?? null,
        stock: p.stock,
        rating: p.rating,
        reviewCount: p.reviewCount,
        badge: p.badge ?? null,
        shortDesc: p.shortDesc ?? "",
        description: p.shortDesc ?? "",
        image: p.image ?? null,
        specs: JSON.stringify(p.specs ?? []),
        features: JSON.stringify(p.features ?? []),
        bestSeller: Boolean(p.bestSeller),
        isNew: Boolean(p.isNew),
        featured: Boolean(p.featured),
      },
      create: {
        id: p.id,
        name: p.name,
        nameEn: p.nameEn ?? "",
        brand: p.brand,
        category: p.category,
        subCategory: p.subCategory,
        price: p.price,
        oldPrice: p.oldPrice ?? null,
        stock: p.stock,
        rating: p.rating,
        reviewCount: p.reviewCount,
        badge: p.badge ?? null,
        shortDesc: p.shortDesc ?? "",
        description: p.shortDesc ?? "",
        image: p.image ?? null,
        specs: JSON.stringify(p.specs ?? []),
        features: JSON.stringify(p.features ?? []),
        bestSeller: Boolean(p.bestSeller),
        isNew: Boolean(p.isNew),
        featured: Boolean(p.featured),
      },
    })
  }

  // --- SiteContent ---
  console.log("→ Upserting site content...")
  for (const [key, value] of Object.entries(defaultContent)) {
    await prisma.siteContent.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    })
  }

  // --- Loyalty Tiers ---
  console.log("→ Upserting loyalty tiers...")
  for (const tier of loyaltyTiers) {
    await prisma.loyaltyTier.upsert({
      where: { name: tier.name },
      update: tier,
      create: tier,
    })
  }
  console.log(`   - ${loyaltyTiers.length} tiers`)

  // --- Sample Coupons ---
  console.log("→ Creating sample coupons...")
  for (const coupon of sampleCoupons) {
    await prisma.coupon.upsert({
      where: { code: coupon.code },
      update: coupon,
      create: coupon,
    })
  }
  console.log(`   - ${sampleCoupons.length} coupons`)

  // --- Shipping Methods ---
  console.log("→ Creating shipping methods...")
  for (const method of shippingMethods) {
    const existing = await prisma.shippingMethod.findFirst({ where: { name: method.name } })
    if (!existing) {
      await prisma.shippingMethod.create({ data: method })
    }
  }
  console.log(`   - ${shippingMethods.length} methods`)

  console.log("✅ Seed complete!")
  console.log(`   - Products: ${products.length}`)
  console.log(`   - Site content keys: ${Object.keys(defaultContent).length}`)
  console.log(`   - Loyalty tiers: ${loyaltyTiers.length}`)
  console.log(`   - Coupons: ${sampleCoupons.length}`)
  console.log(`   - Shipping methods: ${shippingMethods.length}`)
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
