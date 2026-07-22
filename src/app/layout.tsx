import type { Metadata, Viewport } from "next"
import Script from "next/script"
import "./globals.css"
import { NextIntlClientProvider } from "next-intl"
import { Toaster } from "@/components/ui/toaster"
import { Toaster as SonnerToaster } from "@/components/ui/sonner"
import { ThemeProvider } from "@/components/theme-provider"
import { initThemeColor } from "@/store/theme-color-store"
import { CartDrawer } from "@/components/cart-drawer"
import { CheckoutModal } from "@/components/checkout-modal"
import { OtpLoginModal } from "@/components/otp-login-modal"
import { FloatingThemeToggle } from "@/components/floating-theme-toggle"
import { SiteChrome } from "@/components/site-chrome"
import { ChatWidget } from "@/components/chat-widget"
import {
  OrganizationSchema,
  FaqSchema,
  BreadcrumbListSchema,
  AboutPageSchema,
  StoreSchema,
  SiteNavigationElementSchema,
} from "@/components/seo/structured-data"

export function WebSiteSchema() {
  const data = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    inLanguage: "fa-IR",
    image: `${SITE_URL}/logo.svg`,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  )
}
import { ErrorBoundary } from "@/components/error-boundary"
import { AuthProvider } from "@/components/auth-provider"
import { EnamadScript } from "@/components/enamad-badge"
import { CookieConsent } from "@/components/cookie-consent"

const SITE_URL = "https://iranofogh.site"
const SITE_NAME = "ایران افق | Iran Ofogh"
const SITE_DESCRIPTION = "مرجع تخصصی ویدئو پروژکتور در استان البرز | خرید ویدئو پروژکتور استوک و نو با گارانتی معتبر، دوربین مداربسته نظارتی و امنیتی، دوربین نظارتی اماکن ورزشی/آموزشی/اداری/صنعتی، برق خورشیدی و قطعات کامپیوتر با قیمت مناسب و ارسال سریع | متخصص در دوربین IP و انتقال تصویر آنلاین | فروش، نصب، راه‌اندازی و پشتیبانی حرفه‌ای"

const baseStructuredData = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: SITE_NAME,
  alternateName: "Iran Ofogh",
  url: SITE_URL,
  "@id": `${SITE_URL}/#organization`,
  logo: `${SITE_URL}/logo.svg`,
  description: SITE_DESCRIPTION,
  address: {
    "@type": "PostalAddress",
    streetAddress: "گلشهر، بلوار جمهوری",
    addressLocality: "کرج",
    addressRegion: "البرز",
    postalCode: "3146718411",
    addressCountry: "IR",
  },
  telephone: ["+98-26-91300858", "+98-21-91300858"],
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
    opens: "09:00",
    closes: "21:00",
  },
  image: `${SITE_URL}/images/hero-projector.png`,
  priceRange: "$$",
  areaServed: {
    "@type": "Country",
    name: "Iran",
  },
  serviceType: [
    "فروش ویدئو پروژکتور",
    "نصب دوربین مداربسته",
    "فروش برق خورشیدی",
    "فروش قطعات کامپیوتر",
  ],
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} | فروشگاه تخصصی فناوری`,
    template: "%s | ایران افق",
  },
  description:
  "مرجع تخصصی ویدئو پروژکتور در استان البرز | خرید ویدئو پروژکتور استوک و نو با گارانتی معتبر، دوربین مداربسته نظارتی و امنیتی، دوربین نظارتی اماکن ورزشی/آموزشی/اداری/صنعتی، برق خورشیدی و قطعات کامپیوتر با بهترین قیمت | متخصص در دوربین IP و انتقال تصویر آنلاین | فروش، نصب، راه‌اندازی و پشتیبانی حرفه‌ای",
  keywords: [
    "فروشگاه اینترنتی ایران افق",
    "خرید ویدئو پروژکتور",
    "ویدئو پروژکتور اپسون",
    "ویدئو پروژکتور اپتوما",
    "ویدئو پروژکتور استوک با گارانتی",
    "دوربین نظارتی اماکن ورزشی",
    "مرجع تخصصی ویدئو پروژکتور در استان البرز",
    "ویدئو پروژکتور استوک و نو با گارانتی معتبر",
    "دوربین مداربسته نظارتی و امنیتی",
    "دوربین نظارتی اماکن ورزشی",
    "دوربین نظارتی اماکن آموزشی",
    "دوربین نظارتی اماکن اداری",
    "دوربین نظارتی اماکن صنعتی",
    "دوربین IP",
    "انتقال تصویر آنلاین",
    "نصب و راه‌اندازی ویدئو پروژکتور",
    "پشتیبانی ویدئو پروژکتور",
    "فروش تجهیزات امنیتی",
    "خرید دوربین مداربسته",
    "دوربین داهوا",
    "دوربین هایک ویژن",
    "ویدئو پروژکتور استوک و نو با گارانتی معتبر",
    "دوربین مداربسته نظارتی و امنیتی",
    "دوربین نظارتی اماکن ورزشی",
    "دوربین نظارتی اماکن آموزشی",
    "دوربین نظارتی اماکن اداری",
    "دوربین نظارتی اماکن صنعتی",
    "دوربین IP",
    "انتقال تصویر آنلاین",
    "برق خورشیدی",
    "پنل خورشیدی",
    "کیت برق خورشیدی",
    "اینورتر خورشیدی",
    "قطعات کامپیوتر",
    "خرید مانیتور",
    "پردازنده",
    "گارانتی معتبر",
    "ارسال سریع",
    "پشتیبانی فنی",
    "projector",
    "video projector",
    "cctv camera",
    "solar panel",
    "solar kit",
    "pc components",
    "epson projector",
    "optoma projector",
    "dahua camera",
    "iran ofogh",
  ],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  applicationName: SITE_NAME,
  category: "technology",
  classification: "فروشگاه آنلاین",
  referrer: "origin-when-cross-origin",
  icons: {
    icon: "/logo.svg",
    apple: "/logo.svg",
  },
  openGraph: {
    title: `${SITE_NAME} | فروشگاه تخصصی فناوری`,
    description:
      "ویدئو پروژکتور استوک و نو با گارانتی معتبر، دوربین مداربسته نظارتی و امنیتی، دوربین نظارتی اماکن ورزشی/آموزشی/اداری/صنعتی، برق خورشیدی و قطعات کامپیوتر | فروش، نصب، راه‌اندازی و پشتیبانی حرفه‌ای | متخصص در دوربین IP و انتقال تصویر آنلاین",
    url: SITE_URL,
    siteName: SITE_NAME,
    type: "website",
    locale: "fa_IR",
    images: [
      {
        url: `${SITE_URL}/images/hero-projector.png`,
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} - فروشگاه تخصصی فناوری`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@iranofogh",
    creator: "@iranofogh",
    title: `${SITE_NAME} | فروشگاه تخصصی فناوری`,
    description:
      "ویدئو پروژکتور استوک و نو با گارانتی معتبر، دوربین مداربسته نظارتی و امنیتی، دوربین نظارتی اماکن ورزشی/آموزشی/اداری/صنعتی، برق خورشیدی و قطعات کامپیوتر | فروش، نصب، راه‌اندازی و پشتیبانی حرفه‌ای | متخصص در دوربین IP و انتقال تصویر آنلاین",
    images: [`${SITE_URL}/images/hero-projector.png`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  alternates: {
    canonical: SITE_URL,
    languages: {
      "fa-IR": `${SITE_URL}/fa`,
      "en-US": `${SITE_URL}/en`,
    },
  },
  other: {
    "geo.region": "IR-32",
    "geo.placename": "کرج، البرز",
    "language": "fa",
    "revisit-after": "7 days",
    author: SITE_NAME,
    copyright: `© ${new Date().getFullYear()} ${SITE_NAME}`,
    distribution: "global",
    rating: "general",
    "doc-type": "webpage",
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#8b5cf6" },
    { media: "(prefers-color-scheme: dark)", color: "#1e1b4b" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
      <html lang="fa" dir="rtl" suppressHydrationWarning>
        <head>
       <script
         type="application/ld+json"
         dangerouslySetInnerHTML={{ __html: JSON.stringify(baseStructuredData) }}
       />
       <OrganizationSchema />
       <StoreSchema />
       <WebSiteSchema />
       <FaqSchema />
       <AboutPageSchema />
       <SiteNavigationElementSchema />
       <BreadcrumbListSchema
         items={[
           { name: "صفحه اصلی", href: "/" },
         ]}
       />
        <link rel="preconnect" href="https://iranofogh.site" />
        <link rel="dns-prefetch" href="https://iranofogh.site" />
        <link rel="manifest" href="/manifest.json" />
       <meta name="apple-mobile-web-app-capable" content="yes" />
       <meta name="apple-mobile-web-app-status-bar-style" content="default" />
       <meta name="apple-mobile-web-app-title" content="ایران افق" />
       <meta name="mobile-web-app-capable" content="yes" />
       <meta name="application-name" content="ایران افق" />
       <meta name="geo.region" content="IR-32" />
       <meta name="geo.placename" content="کرج، البرز" />
       <meta name="ICBM" content="35.8327,50.9916" />
       <meta name="author" content={SITE_NAME} />
       <meta name="theme-color" content="#8b5cf6" />
       <meta name="google-site-verification" content="verification-token" />
       <Script
         src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA4_ID || "G-5MYS6S4Q2S"}`}
         strategy="afterInteractive"
       />
       <Script id="ga4-init" strategy="afterInteractive">
         {`window.dataLayer = window.dataLayer || [];
 function gtag(){dataLayer.push(arguments);}
 gtag('js', new Date());
 gtag('config', '${process.env.NEXT_PUBLIC_GA4_ID || "G-5MYS6S4Q2S"}');
 gtag('config', '${process.env.NEXT_PUBLIC_GA4_ID || "G-5MYS6S4Q2S"}', {
   page_path: window.location.pathname,
   anonymize_ip: true,
 });`}
       </Script>
       <Script id="sw-register" strategy="afterInteractive">
         {`if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).then(reg => {
      console.log('SW registered:', reg.scope);
      reg.onupdatefound = () => {
        const installingWorker = reg.installing;
        if (installingWorker) {
         installingWorker.onstatechange = () => {
           if (installingWorker.state === 'installed' && navigator.serviceWorker.controller) {
             console.log('SW update available');
           }
         };
        }
      };
    }).catch(err => console.error('SW registration failed:', err));
  });
}`}
       </Script>
        </head>
        <body className="font-sans antialiased bg-background text-foreground">
         <ThemeProvider
           attribute="class"
           defaultTheme="light"
           enableSystem
           disableTransitionOnChange
         >
           <NextIntlClientProvider>
             <ErrorBoundary>
               <AuthProvider>
                 <SiteChrome>{children}</SiteChrome>
               </AuthProvider>
             </ErrorBoundary>
             <ChatWidget />
           </NextIntlClientProvider>
           <Toaster />
           <SonnerToaster position="top-center" closeButton />
           <CheckoutModal />
           <OtpLoginModal />
           <CartDrawer />
           <FloatingThemeToggle />
          </ThemeProvider>
          {process.env.LUCKY_ORANGE_SITE_ID && (
           <script 
             async 
             defer 
             src={`https://tools.luckyorange.com/core/lo.js?site-id=${process.env.LUCKY_ORANGE_SITE_ID}`} 
           />
         )}
          <EnamadScript />
          <CookieConsent />
         </body>
      </html>
    )
  }
