# Iran Ofogh — فروشگاه اینترنتی ایران افق

یک فروشگاه ساز مدرن و کامل مبتنی بر **Next.js** با قابلیت‌های پیشرفته، طراحی واکنش‌گرا، پشتیبانی از چندزبانگی (فارسی/انگلیسی) و یکپارچه‌سازی با درگاه‌های پرداخت ایرانی.

## Tech Stack

| لایه | فناوری |
|------|--------|
| **Framework** | Next.js 16 (App Router) |
| **Language** | TypeScript 5 |
| **Styling** | Tailwind CSS 4 + shadcn/ui |
| **Database ORM** | Prisma 6 |
| **Database** | Supabase (PostgreSQL) |
| **State Management** | Zustand 5 |
| **Validation** | Zod 4 |
| **Forms** | React Hook Form |
| **Auth** | JWT (jose) + Supabase Auth + 2FA/OTP |
| **Real-time** | Socket.io |
| **Search** | Elasticsearch |
| **Cache** | Redis (ioredis) |
| **API** | REST + GraphQL (GraphQL Yoga) |
| **Testing (Unit)** | Vitest + Testing Library |
| **Testing (E2E)** | Playwright |
| **i18n** | next-intl |
| **Animation** | Framer Motion |
| **Charts** | Recharts |
| **Payments** | ZarinPal, Mellat, Pasargad, Saman |
| **Container** | Docker + Caddy |
| **PWA** | Service Worker + Manifest |

## Project Structure

```
├── src/
│   ├── app/
│   │   ├── (public)/         # صفحات عمومی (صفحه اصلی، محصولات، بلاگ، تماس، درباره ما)
│   │   ├── admin/            # پنل مدیریت (۲۰+ مسیر API)
│   │   ├── api/              # API Routes (auth, cart, payment, admin, blog, ...)
│   │   ├── api/graphql/      # GraphQL endpoint
│   │   └── layout.tsx        # Root layout
│   ├── components/
│   │   ├── ui/               # کامپوننت‌های shadcn/ui (دکمه، کارت، مدال، فرم)
│   │   ├── admin/            # ۳۵+ کامپوننت مخصوص پنل مدیریت
│   │   ├── __tests__/        # تست‌های واحد کامپوننت‌ها
│   │   └── (hero-slider, product-carousel, mega-menu, site-header, footer, ...)
│   ├── lib/
│   │   ├── prisma.ts         # کلاینت Prisma
│   │   ├── supabase/         # کلاینت Supabase
│   │   ├── payment/          # درگاه‌های پرداخت (mellat, pasargad, saman)
│   │   ├── graphql/schema.ts # Schema GraphQL
│   │   ├── rate-limit.ts     # محدودسازی نرخ درخواست
│   │   ├── rbac.ts           # کنترل دسترسی مبتنی بر نقش
│   │   ├── redis.ts          # کلاینت Redis
│   │   ├── elasticsearch.ts  # کلاینت Elasticsearch
│   │   ├── socket-client.ts  # کلاینت Socket.io
│   │   └── bale.ts           # پیام‌رسان بله (سفیر)
│   ├── hooks/                # هوک‌های سفارشی (useMobile, useToast, ...)
│   ├── store/                # storeهای Zustand (cart, wishlist, compare, user, ...)
│   ├── data/                 # داده‌های استاتیک JSON
│   ├── messages/             # فایل‌های ترجمه (fa.json, en.json)
│   └── i18n.ts               # تنظیمات بین‌المللی‌سازی
├── __tests__/                # تست‌های واحد سطح بالا
├── tests/e2e/                # تست‌های اند-تو-اند (Playwright)
├── prisma/
│   └── schema.prisma         # Schema دیتابیس
├── supabase/
│   ├── migrations/           # مهاجرت‌های Supabase
│   └── seed.sql              # داده‌های اولیه
├── public/                   # فایل‌های استاتیک (تصاویر، manifest.json, sw.js, sitemap.xml)
├── scripts/                  # اسکریپت‌های کمکی
├── Dockerfile                # کانتینر Next.js
├── Dockerfile.socket         # کانتینر Socket.io
├── docker-compose.yml        # orchestration سرویس‌ها
├── Caddyfile                 # reverse proxy با Caddy
└── vitest.config.ts          # تنظیمات Vitest
```

## Features

### فروشگاهی
- مدیریت محصولات، دسته‌بندی‌ها و برندها
- سبد خرید و لیست علاقه‌مندی‌ها
- مقایسه محصولات
- تخفیف‌ها و کدهای تخفیف
- مدیریت موجودی انبار
- حمل و نقل و مالیات
- کیف پول و سیستم وفاداری
- نظرات و امتیازات

### احراز هویت و امنیت
- ورود/ثبت‌نام با ایمیل و رمز عبور
- احراز هویت دو مرحله‌ای (2FA)
- ورود با رمز یکبارمصرف (OTP) از طریق پیام‌رسان بله
- کنترل دسترسی مبتنی بر نقش (RBAC)
- محدودسازی نرخ درخواست (Rate Limiting)

### پنل مدیریت
- داشبورد تحلیلی با نمودارهای Recharts
- مدیریت کاربران، سفارشات و محتوا
- مدیریت بارکد و پشتیبان‌گیری
- مدیریت کش و امنیت
- بیش از ۳۰ مسیر API اختصاصی

### فنی
- **PWA**: پشتیبانی از نصب به عنوان اپلیکیشن
- **SEO**: structured data، breadcrumb، sitemap خودکار
- **Real-time**: اعلان‌های لحظه‌ای با Socket.io
- **Search**: جستجوی پیشرفته با Elasticsearch
- **Cache**: کشینگ با Redis
- **i18n**: پشتیبانی کامل از فارسی و انگلیسی
- **GraphQL API**: به همراه REST API
- **دیتابیس دوگانه**: Prisma (مدل‌سازی) + Supabase (احراز هویت و فایل)

### درگاه‌های پرداخت
- زرین‌پال (ZarinPal)
- ملت (Mellat)
- پاسارگاد (Pasargad)
- سامان (Saman)

### تست
- **تست‌های واحد**: Vitest + React Testing Library (۱۵+ فایل تست)
- **تست‌های E2E**: Playwright

## Getting Started

### پیش‌نیازها
- Node.js 20+
- Docker (برای Redis و Elasticsearch)
- Supabase account (برای دیتابیس و احراز هویت)

### نصب

```bash
# 1. Clone repository
git clone <repository-url>
cd iranofogh

# 2. Install dependencies
npm install

# 3. Copy environment variables
cp .env.example .env
# سپس مقادیر .env را تنظیم کنید

# 4. Run database migrations
npx prisma migrate dev

# 5. Start development server
npm run dev
```

### راه‌اندازی با Docker

```bash
docker-compose up -d
```

### اجرای تست‌ها

```bash
# تست‌های واحد
npm test

# تست‌های E2E
npm run test:e2e

# پوشش تست
npm run test:coverage
```

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | شروع سرور توسعه (پورت 3000) |
| `npm run build` | ساخت نسخه production + کپی فایل‌ها |
| `npm run start` | اجرای نسخه production |
| `npm run lint` | بررسی کیفیت کد با ESLint |
| `npm test` | اجرای تست‌های واحد |
| `npm run test:e2e` | اجرای تست‌های E2E |
| `npm run test:coverage` | گزارش پوشش تست |
| `npm run db:push` | همگام‌سازی schema Prisma با دیتابیس |
| `npm run db:migrate` | اجرای مهاجرت Prisma |
| `npm run db:seed` | پر کردن دیتابیس با داده‌های اولیه |
| `npm run analyze` | تحلیل باندل |

## Environment Variables

فایل `.env.example` شامل تمام متغیرهای محیطی مورد نیاز است. مهم‌ترین آن‌ها:

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | آدرس دیتابیس PostgreSQL |
| `JWT_SECRET` | کلید امضای توکن JWT |
| `NEXT_PUBLIC_SUPABASE_URL` | آدرس پروژه Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | کلید عمومی Supabase |
| `ZARINPAL_MERCHANT_ID` | مرچنت آیدی زرین‌پال |
| `REDIS_URL` | آدرس سرور Redis |
| `ELASTICSEARCH_URL` | آدرس سرور Elasticsearch |

## Architecture Highlights

- **App Router**: استفاده از معماری جدید Next.js 16 با مسیرهای گروه‌بندی‌شده
- **Server Components**: استفاده حداکثری از کامپوننت‌های سرور برای SEO و性能
- **Parallel Data Stores**: Zustand برای state management سمت کلاینت
- **Modular APIs**: ترکیب REST + GraphQL برای انعطاف‌پذیری
- **Hybrid Database**: Prisma برای مدل‌سازی و مهاجرت + Supabase برای احراز هویت
- **Real-time Architecture**: Socket.io برای اعلان‌ها و به‌روزرسانی‌های لحظه‌ای

## License

ISC
