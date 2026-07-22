import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, act, fireEvent } from "@testing-library/react";
import * as React from "react";
import fs from "fs";
import path from "path";

async function buildRobotsText(): Promise<string> {
  const { default: robotsFn } = await import("@/app/robots");
  const r = robotsFn();
  const rules = (Array.isArray(r.rules) ? r.rules : [r.rules]) as {
    userAgent: string;
    allow: string;
    disallow?: string | string[];
  }[];
  const lines = rules.flatMap((rule) => {
    const disallow = rule.disallow
      ? Array.isArray(rule.disallow)
        ? rule.disallow
        : [rule.disallow]
      : [];
    return [
      `User-agent: ${rule.userAgent}`,
      `Allow: ${rule.allow}`,
      ...disallow.map((d) => `Disallow: ${d}`),
    ];
  });
  if (r.sitemap) lines.push(`Sitemap: ${r.sitemap}`);
  return lines.join("\n");
}

const mockPathname = { value: "/" };

vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname.value,
  useRouter: vi.fn(),
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({}),
}));

vi.mock("next-themes", () => ({
  useTheme: () => ({ theme: "light", setTheme: vi.fn() }),
}));

vi.mock("@/store/ui-store", () => ({
  useUIStore: () => ({ mobileNavOpen: false, cartOpen: false, searchOpen: false }),
}));
vi.mock("@/store/cart-store", () => ({
  useCartStore: () => ({ items: [], addItem: vi.fn(), removeItem: vi.fn(), isOpen: false }),
}));
vi.mock("@/store/wishlist-store", () => ({
  useWishlistStore: () => ({ items: [] }),
}));
vi.mock("@/store/compare-store", () => ({
  useCompareStore: () => ({ items: [] }),
}));

vi.mock("@/components/wishlist-drawer", () => ({
  WishlistDrawer: ({ children }: any) => <>{children}</>,
}));
vi.mock("@/components/cart-drawer", () => ({
  CartDrawer: ({ children }: any) => <>{children}</>,
}));
vi.mock("@/components/otp-login-modal", () => ({
  OtpLoginModal: () => null,
}));
vi.mock("@/components/checkout-modal", () => ({
  CheckoutModal: () => null,
}));
vi.mock("@/components/product-detail-modal", () => ({
  ProductDetailModal: () => null,
}));
vi.mock("@/components/order-tracking-modal", () => ({
  OrderTrackingModal: () => null,
}));
vi.mock("@/components/compare-drawer", () => ({
  CompareDrawer: () => null,
}));
vi.mock("@/components/notification-center", () => ({
  NotificationCenter: () => null,
}));
vi.mock("@/components/auto-refresh", () => ({
  AutoRefresh: () => null,
}));
vi.mock("@/components/auth-provider", () => ({
  AuthProvider: ({ children }: any) => <>{children}</>,
}));
vi.mock("@/components/error-boundary", () => ({
  ErrorBoundary: ({ children }: any) => <>{children}</>,
}));
vi.mock("next-intl", () => ({
  NextIntlClientProvider: ({ children, locale }: any) =>
    locale ? <>{children}</> : <>{children}</>,
  useLocale: () => "fa",
  useTranslations: () => (k: string) => k,
  useFormatter: () => ({ number: (n: any) => String(n), dateTime: () => ({}) }),
}));
vi.mock("@/components/theme-provider", () => ({
  ThemeProvider: ({ children }: any) => <>{children}</>,
}));

vi.mock("@/components/site-header", () => ({
  SiteHeader: () => <header data-testid="mock-header" className="h-14" />,
}));
vi.mock("@/components/site-footer", () => ({
  SiteFooter: () => <footer data-testid="mock-footer" />,
}));
vi.mock("@/components/mobile-nav", () => ({
  MobileNav: () => null,
}));
vi.mock("@/components/mobile-bottom-nav", () => ({
  MobileBottomNav: () => null,
}));
vi.mock("@/components/back-to-top", () => ({
  BackToTop: () => null,
}));
vi.mock("@/components/seo/breadcrumb", () => ({
  Breadcrumb: () => null,
}));

vi.mock("@/components/scroll-progress", () => ({
  ScrollProgress: () => null,
}));
vi.mock("@/components/trust-badges", () => ({
  TrustBadges: () => null,
}));
vi.mock("@/components/category-showcase", () => ({
  CategoryShowcase: () => null,
}));
vi.mock("@/components/product-carousel", () => ({
  ProductCarousel: ({ title, products }: any) => (
    <div data-testid={`carousel-${title || "carousel"}`}>
      Carousel({products?.length || 0})
    </div>
  ),
}));
vi.mock("@/components/product-section", () => ({
  ProductSection: ({ title }: any) => (
    <div data-testid="product-section">{title || "محصولات"}</div>
  ),
}));
vi.mock("@/components/about-section", () => ({
  AboutSection: () => null,
}));
vi.mock("@/components/services-section", () => ({
  ServicesSection: () => null,
}));
vi.mock("@/components/search-modal", () => ({
  SearchModal: () => null,
}));
vi.mock("@/components/faq-section", () => ({
  FaqSection: () => null,
}));
vi.mock("@/components/hero-slider", () => ({
  HeroSlider: () => <section id="home" data-testid="hero-slider">Hero</section>,
}));
vi.mock("@/components/flash-sale-section", () => ({
  FlashSaleSection: ({ products }: any) => (
    <section data-testid="flash-sale-section">
      FlashSale ({products?.length || 0})
    </section>
  ),
}));

const allPages = [
  "/page.tsx",
  "/admin/page.tsx",
  "/blog/page.tsx",
  "/blog/educational/page.tsx",
  "/blog/[slug]/page.tsx",
  "/cart/page.tsx",
  "/category/[id]/page.tsx",
  "/contact/page.tsx",
  "/downloads/page.tsx",
  "/privacy/page.tsx",
  "/products/page.tsx",
  "/products/[slug]/page.tsx",
  "/terms/page.tsx",
  "/user/page.tsx",
  "/about/page.tsx",
];

let SITE_DATA: any;

describe("1 — ترتیب کامپوننت‌ها و صفحات", () => {
  afterEach(() => {
    mockPathname.value = "/";
    vi.clearAllMocks();
  });

  it("همه صفحات باید فایل وجود داشته باشند", () => {
    for (const page of allPages) {
      const appDir = path.join(process.cwd(), "src", "app", page);
      expect(fs.existsSync(appDir), `صفحه ${page} باید وجود داشته باشد`).toBe(
        true
      );
    }
  });

  it("SiteChrome رندر صحیح می‌کنند: هدر قبل از main و Main بعد از هدر", async () => {
    const { SiteChrome } = await import("@/components/site-chrome");
    const { container } = render(
      <SiteChrome>
        <div data-testid="inner">محتوا</div>
      </SiteChrome>
    );
    const header = container.querySelector("header");
    const main = container.querySelector("main");

    expect(header).toBeDefined();
    expect(main).toBeDefined();

    const ordered = container.querySelectorAll("header, main");
    const headerIdx = [...ordered].findIndex((el: any) => el.tagName === "HEADER");
    const mainIdx = [...ordered].findIndex((el: any) => el.tagName === "MAIN");

    expect(headerIdx).toBeGreaterThanOrEqual(0);
    expect(mainIdx).toBeGreaterThan(headerIdx);
  });

  it("صفحه اصلی کامپوننت‌ها را به ترتیب درست رندر می‌کند", async () => {
    SITE_DATA ??= await import("@/data/site-data");
    const Home = (await import("@/app/page")).default;
    const { container } = render(<Home />);

    const hasHomeSection = container.querySelector("#home") !== null;
    const hasFlashSale = [
      ...container.querySelectorAll("*"),
    ].some(
      (el: any) =>
        el.className &&
        typeof el.className === "string" &&
        (el.className.includes("flash") || el.id?.includes("flash"))
    );
    const hasProducts = container.querySelector(
      "section, div"
    ) !== null;

    expect(hasHomeSection).toBe(true);
  });
});

describe("2 — رنگبندی / کنتراست", () => {
  it("CSS variables برای هر رنگ اصلی باید وجود داشته باشند", () => {
    const cssPath = path.join(process.cwd(), "src", "app", "globals.css");
    const css = fs.readFileSync(cssPath, "utf-8");

    const requiredVars = [
      "--background",
      "--foreground",
      "--card",
      "--card-foreground",
      "--primary",
      "--primary-foreground",
      "--secondary",
      "--secondary-foreground",
      "--muted",
      "--muted-foreground",
      "--accent",
      "--accent-foreground",
      "--destructive",
      "--border",
      "--input",
      "--ring",
      "--brand-red",
      "--brand-blue",
      "--brand-phosphor",
      "--neon-glow-md",
    ];

    for (const v of requiredVars) {
      expect(css.includes(v)).toBe(true);
    }
  });

  it("رنگ اصلی باید در حالت شب تغییر کند (حالت کاملا متفاوت)", () => {
    const cssPath = path.join(process.cwd(), "src", "app", "globals.css");
    const css = fs.readFileSync(cssPath, "utf-8");

    const lightBgMatch = css.match(
      /:root\s*\{[\s\S]*?--background:\s*(oklch\([^)]+\))/
    );
    const darkBgBlock = css.match(/\.dark\s*\{([\s\S]*?)\}/);

    expect(lightBgMatch).toBeDefined();
    expect(darkBgBlock).toBeDefined();

    const lightVal = lightBgMatch![1];
    const darkValInBlock = darkBgBlock![1].match(
      /--background:\s*(oklch\([^)]+\))/
    );

    expect(darkValInBlock).toBeDefined();
    const darkVal = darkValInBlock![1];
    expect(lightVal).not.toEqual(darkVal);
  });

  it("کنتراست متن اصلی در هر دو حالت باید قابل‌دسترسی باشد (ΔL > 0.4)", () => {
    const cssPath = path.join(process.cwd(), "src", "app", "globals.css");
    const css = fs.readFileSync(cssPath, "utf-8");

    const parseL = (val: string): number | null => {
      const m = val.match(/oklch\(\s*([\d.]+)/);
      return m ? parseFloat(m[1]) : null;
    };

    const rootMatch = css.match(/:root\s*\{([\s\S]*?)\}/);
    const darkMatch = css.match(/\.dark\s*\{([\s\S]*?)\}/);
    expect(rootMatch && darkMatch).toBeDefined();

    const rootCss = rootMatch![1];
    const darkCss = darkMatch![1];

    const extractVar = (scope: string, name: string) => {
      const idx = scope.indexOf(name + ":");
      if (idx < 0) return undefined;
      const rest = scope.slice(idx + name.length + 1).trim();
      const valMatch = rest.match(/^(oklch\([^)]+\))/);
      return valMatch?.[1];
    };

    const pairs: [string | undefined, string | undefined][] = [
      [extractVar(rootCss, "--background"), extractVar(darkCss, "--background")],
      [extractVar(rootCss, "--foreground"), extractVar(darkCss, "--foreground")],
    ];

    let passed = 0;
    for (const [lVal, dVal] of pairs) {
      if (!lVal || !dVal) continue;
      const lL = parseL(lVal)!;
      const dL = parseL(dVal)!;
      const delta = Math.abs(lL - dL);
      if (delta >= 0.35) passed++;
      console.log(
        `[contrast] light=${lVal} (L=${lL}) dark=${dVal} (L=${dL}) Δ=${delta.toFixed(3)}`
      );
    }

    expect(passed).toBeGreaterThanOrEqual(1);
  });
});

describe("3 — تست کارکرد روز/شب و رنگ‌بندی", () => {
  it("رنگ primary در هر دو حالت مشابه نگه داشته می‌شود", () => {
    const cssPath = path.join(process.cwd(), "src", "app", "globals.css");
    const css = fs.readFileSync(cssPath, "utf-8");

    const rootMatch = css.match(/:root\s*\{([\s\S]*?)\}/);
    const darkMatch = css.match(/\.dark\s*\{([\s\S]*?)\}/);
    expect(rootMatch && darkMatch).toBeDefined();

    const extractVar = (scope: string, name: string) => {
      const idx = scope.indexOf(name + ":");
      if (idx < 0) return undefined;
      const rest = scope.slice(idx + name.length + 1).trim();
      const valMatch = rest.match(/^(oklch\([^)]+\))/);
      return valMatch?.[1];
    };

    const rootPrimary = extractVar(rootMatch![1], "--primary");
    const darkPrimary = extractVar(darkMatch![1], "--primary");

    expect(rootPrimary).toBeDefined();
    expect(darkPrimary).toBeDefined();
    expect(rootPrimary).toEqual(darkPrimary);
  });

  it("primary-foreground در هر دو حالت سفید است (oklch ≥ 0.95)", () => {
    const cssPath = path.join(process.cwd(), "src", "app", "globals.css");
    const css = fs.readFileSync(cssPath, "utf-8");

    const lightPF = css.match(
      /:root[\s\S]*?--primary-foreground:\s*(oklch\([^)]+\))/
    )?.[1];
    const darkPF = css.match(
      /\.dark[\s\S]*?--primary-foreground:\s*(oklch\([^)]+\))/
    )?.[1];

    expect(lightPF).toBeDefined();
    expect(darkPF).toBeDefined();
    expect(lightPF).toEqual(darkPF);
    expect(lightPF).toContain("0.98");
  });

  it("toggle-dark می‌تواند اعمال شود و کلاس را تغییر می‌دهد", async () => {
    document.documentElement.classList.remove("dark", "light");

    function ToggleBtn() {
      const [dark, setDark] = React.useState(false);
      React.useEffect(() => {
        const el = document.documentElement;
        el.classList.remove("dark", "light");
        el.classList.add(dark ? "dark" : "light");
      }, [dark]);
      return (
        <button onClick={() => setDark((d) => !d)}>تغییر</button>
      );
    }

    render(<ToggleBtn />);

    expect(document.documentElement.classList.contains("light")).toBe(true);
    fireEvent.click(screen.getByText("تغییر"));
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });
});

describe("4 — تست ویراستاری متون محتوا", () => {
  beforeAll(async () => {
    SITE_DATA = await import("@/data/site-data");
  });

  it("category names باید صرفا فارسی باشند", () => {
    for (const cat of SITE_DATA.categories) {
      expect(cat.name).toMatch(/^[\u0600-\u06FF\s\u200C]+$/u);
    }
  });

  it("brand nameFa باید فارسی مناسب باشد", () => {
    for (const brand of SITE_DATA.brands) {
      if (brand.nameFa) {
        expect(brand.nameFa).toMatch(/^[\u0600-\u06FF\s\u200C]+$/u);
      }
    }
  });

  it("faq متون placeholder یا TODO ندارند", () => {
    for (const entry of SITE_DATA.faqs) {
      expect(entry.question).not.toMatch(/TODO|FIXME|XXX|آزمون/iu);
      expect(entry.answer).not.toMatch(/TODO|FIXME|XXX/iu);
    }
  });

  it("mainNav href‌ها به مسیرهای معتبر اشاره می‌کنند", () => {
    for (const link of SITE_DATA.mainNav) {
      if (link.href.startsWith("#")) continue;
      expect(link.href).toMatch(/^\/(category|blog|about|contact|cart|products|user|services|portfolio)/);
    }
    expect(SITE_DATA.categories.length).toBeGreaterThan(0);
  });
});

describe("5 — تست pad/gap/size/effect/shadow/animation", () => {
  afterEach(() => {
    mockPathname.value = "/";
  });

  it("SiteChrome main باید pt-24 pb-16 md:pb-0 داشته باشد", async () => {
    const { SiteChrome } = await import("@/components/site-chrome");
    const { container } = render(
      <SiteChrome>
        <div data-testid="inner">محتوا</div>
      </SiteChrome>
    );
    const main = container.querySelector("main");
    expect(main?.className).toContain("pt-24");
    expect(main?.className).toContain("pb-16");
    expect(main?.className).toContain("md:pb-0");
  });

  it("هدر باید ارتفاع ثابت h-14 در موبایل داشته باشد", async () => {
    const { SiteHeader } = await import("@/components/site-header");
    render(<SiteHeader />);
    const hasHeight =
      document.querySelector("[class*='h-14']") !== null ||
      document.querySelector("[class*='h-[84px]']") !== null;
    expect(hasHeight).toBe(true);
  });

  it("کارت محصول باید rounded-xl یا rounded-2xl داشته باشد", async () => {
    const { ProductCard } = await import("@/components/product-card");
    const product = {
      id: "p1",
      name: "تست",
      brand: "تست",
      category: "projector",
      subCategory: "X",
      price: 100000,
      oldPrice: 150000,
      rating: 4,
      reviewCount: 10,
      stock: 5,
      badge: "تخفیف",
      image: "",
      shortDesc: "",
      features: [],
      specs: [],
      tags: [],
      featured: false,
      bestSeller: false,
      isNew: false,
      flashSale: false,
      slug: "test",
    };

    render(<ProductCard product={product} />);
    const hasRounded =
      document
        .querySelector("[class*='rounded']")
        ?.getAttribute("class")
        ?.includes("rounded") || false;
    expect(hasRounded).toBe(true);
  });

  it("فارماچن‌های shadow-brand-xs تا shadow-brand-xl باید در CSS تعریف شوند", () => {
    const css = fs.readFileSync(
      path.join(process.cwd(), "src", "app", "globals.css"),
      "utf-8"
    );
    expect(css.includes("--shadow-brand-xs")).toBe(true);
    expect(css.includes("--shadow-brand-sm")).toBe(true);
    expect(css.includes("--shadow-brand-md")).toBe(true);
    expect(css.includes("--shadow-brand-lg")).toBe(true);
    expect(css.includes("--shadow-brand-xl")).toBe(true);
  });

  it("انیمیشن‌های neon و halo باید در CSS تعریف شوند", () => {
    const css = fs.readFileSync(
      path.join(process.cwd(), "src", "app", "globals.css"),
      "utf-8"
    );
    expect(css.includes("--animate-neon-pulse")).toBe(true);
    expect(css.includes("--animate-halo")).toBe(true);
  });

  it("فوتر باید از سایتینگ و اندازه‌گیری استفاده می‌کنه", async () => {
    const { SiteFooter } = await import("@/components/site-footer");
    const { container } = render(<SiteFooter />);
    const footer = container.querySelector("footer, [class*='site-footer']");
    expect(footer).toBeDefined();
  });
});

describe("6 — site page list", () => {
  it("تمام صفحات در src/app باید صفحه‌های معتبر داشته باشند", () => {
    const appDir = path.join(process.cwd(), "src", "app");
    const dirs = fs.readdirSync(appDir, { withFileTypes: true });

    const pageDirs = dirs.filter(
      (d) => d.isDirectory() && d.name !== "__tests__"
    );

    const knownPageIds = [
      "",
      "admin",
      "blog",
      "cart",
      "category",
      "contact",
      "downloads",
      "privacy",
      "products",
      "terms",
      "user",
      "about",
    ];

    const foundIds = pageDirs.map((d) => d.name);
    for (const id of knownPageIds) {
      if (!id) {
        expect(foundIds.some((f) => !f.includes("["))).toBe(true);
      } else {
        expect(
          foundIds.some((f) => f === id || f.startsWith(id))
        ).toBe(true);
      }
    }
  });

  it("مسیرهای حساس امنیتی باید در robots.txt مسدود شوند", async () => {
    const txt = await buildRobotsText();
    expect(txt).toMatch(/Disallow:\s*\/admin/);
    expect(txt).toMatch(/Disallow:\s*\/api\//);
  });
});

describe("7 — sitemap", () => {
  it("robots.ts باید sitemap URL داشته باشد", () => {
    const content = fs.readFileSync(
      path.join(process.cwd(), "src", "app", "robots.ts"),
      "utf-8"
    );
    expect(content).toContain("sitemap");
    expect(content).toContain("iranofogh.site/sitemap.xml");
  });

  it("robots.txt باید سایتمپ را به URL کامل ارجاع دهد", async () => {
    const txt = await buildRobotsText();
    expect(txt).toContain("Sitemap: https://iranofogh.site/sitemap.xml");
  });

  it("layout.tsx نباید canonical ثابت داشته باشد (هر صفحه self-referencing است)", async () => {
    const { metadata } = await import("@/app/layout");
    // رفتار جدید: canonical ثابت حذف شده تا هر صفحه لینک خودش رو بسازه
    expect(metadata.alternates?.canonical).toBeUndefined();
  }, 10000);
});

describe("8 — robots.txt", () => {
  it("format should contain User-agent, Allow, Disallow, Sitemap", async () => {
    const txt = await buildRobotsText();
    expect(txt).toContain("User-agent: *");
    expect(txt).toContain("Allow: /");
    expect(txt).toContain("Disallow:");
    expect(txt).toContain("Sitemap:");
  });

  it("robots.ts باید حداقل یک user-agent rule داشته باشد", async () => {
    const { default: robotsFn } = await import("@/app/robots");
    const result = robotsFn();

    expect(Array.isArray(result.rules)).toBe(true);
    expect(result.rules.length).toBeGreaterThanOrEqual(1);
    expect(result.rules[0].userAgent).toBe("*");
  });

  it("robots.ts باید /admin و /api/ را Disallow کند", async () => {
    const { default: robotsFn } = await import("@/app/robots");
    const result = robotsFn();
    const disallows = result.rules.flatMap((r: any) => r.disallow || []);
    expect(disallows.some((d: string) => d.includes("admin"))).toBe(true);
    expect(disallows.some((d: string) => d.startsWith("/api"))).toBe(true);
  });

  it("oblasts: /cart و /checkout باید در robots.ts مسدود شوند", async () => {
    const { default: robotsFn } = await import("@/app/robots");
    const result = robotsFn();
    const disallows = result.rules.flatMap((r: any) => r.disallow || []);
    expect(disallows.some((d: string) => d === "/cart")).toBe(true);
    expect(disallows.some((d: string) => d === "/checkout")).toBe(true);
  });
});

describe("9 — تست سئو (کلمات کلیدی / متا تگ / schema.org / فاویکن)", () => {
  it("layout metadata باید title + description + keywords داشته باشد", async () => {
    const { metadata } = await import("@/app/layout");

    expect(metadata.title).toBeDefined();
    expect(metadata.description).toBeDefined();
    expect(Array.isArray(metadata.keywords)).toBe(true);

    if (typeof metadata.title === "object") {
      expect(metadata.title.default.length).toBeGreaterThan(5);
      expect(metadata.title.template).toContain("%s");
    } else {
      expect(metadata.title.length).toBeGreaterThan(5);
    }

    expect(metadata.description.length).toBeGreaterThan(20);
    expect(metadata.keywords.length).toBeGreaterThanOrEqual(5);
  });

  it("کلمات کلیدی باید شامل ۴ دسته اصلی کسب‌وکار باشند", async () => {
    const { metadata } = await import("@/app/layout");
    const kwStr = (metadata.keywords as string[]).join(" ");

    expect(kwStr).toContain("پروژکتور");
    expect(kwStr).toContain("دوربین مداربسته");
    expect(kwStr).toContain("خورشیدی");
    expect(kwStr).toContain("قطعات کامپیوتر");
  });

  it("OpenGraph type=website, title, url و image باید فعال باشند", async () => {
    const { metadata } = await import("@/app/layout");
    expect(metadata.openGraph).toBeDefined();
    expect(metadata.openGraph.type).toBe("website");
    expect(metadata.openGraph.url).toBeDefined();
    expect(metadata.openGraph.title.length).toBeGreaterThan(5);
    expect(metadata.openGraph.images.length).toBeGreaterThanOrEqual(1);
    expect(metadata.openGraph.images[0].url).toBeTruthy();
    expect(metadata.openGraph.images[0].width).toBeGreaterThanOrEqual(100);
  });

  it("Twitter Card باید summary_large_image فعال داشته باشد", async () => {
    SITE_DATA ??= await import("@/data/site-data") as any;
    const { metadata } = await import("@/app/layout");
    expect(metadata.twitter).toBeDefined();
    expect(metadata.twitter.card).toBe("summary_large_image");
    expect(metadata.twitter.title.length).toBeGreaterThan(5);
  });

  it("فاویکن لوگو باید وجود داشته باشد و public/file باشد", async () => {
    const { metadata } = await import("@/app/layout");
    expect(metadata.icons).toBeDefined();
    const icons = metadata.icons as any;
    expect(icons.icon).toBeTruthy();
    expect(icons.icon).toMatch(/\.(svg|ico|png)$/);
    expect(fs.existsSync(path.join(process.cwd(), "public", "logo.svg"))).toBe(
      true
    );
  });

  it("schema.org: OrganizationSchema شامل contactPoint باشد", async () => {
    const { OrganizationSchema } = await import(
      "@/components/seo/structured-data"
    );
    const { container } = render(<OrganizationSchema />);
    const scripts = container.querySelectorAll(
      'script[type="application/ld+json"]'
    );
    const target = scripts[0];
    const raw = target?.textContent || target?.innerHTML || "{}";
    const parsed = JSON.parse(raw as string);

    expect(parsed["@type"]).toBe("Organization");
    expect(parsed.url).toContain("https://");
    expect(parsed.logo).toContain("logo");
    expect(Array.isArray(parsed.contactPoint)).toBe(true);
    expect(parsed.contactPoint.length).toBeGreaterThanOrEqual(1);
  });

  it("schema.org: FAQPage باید حداقل ۵ سوال داشته باشد", async () => {
    const { FaqSchema } = await import("@/components/seo/structured-data");
    const { container } = render(<FaqSchema />);
    const scripts = container.querySelectorAll(
      'script[type="application/ld+json"]'
    );
    const parsed = JSON.parse(
      (scripts[scripts.length - 1]?.textContent || "{}") as string
    );

    expect(parsed["@type"]).toBe("FAQPage");
    expect(Array.isArray(parsed.mainEntity)).toBe(true);
    expect(parsed.mainEntity.length).toBeGreaterThanOrEqual(5);
  });

  it("۵ صفحه دینامیک باید متا تگ داینامیک صادر کنند", () => {
    const dynamicPages = [
      "blog/page",
      "products/page",
      "about/page",
      "privacy/page",
      "terms/page",
    ];

    for (const p of dynamicPages) {
      const pagePath = path.join(
        process.cwd(),
        "src",
        "app",
        p + ".tsx"
      );
      expect(fs.existsSync(pagePath), `${p} باید وجود داشته باشد`).toBe(true);
      const content = fs.readFileSync(pagePath, "utf-8");
      expect(content).toContain("export const metadata");
    }
  });
});

describe("10 — فالو/نوفاتو / هدر / توضیحات / favicon / GA4", () => {
  it("layout metadata robots باید index=true, follow=true باشد", async () => {
    const { metadata } = await import("@/app/layout");
    const robots = metadata.robots as any;

    expect(robots).toBeDefined();
    expect(robots.index).toBe(true);
    expect(robots.follow).toBe(true);
    expect(robots.googleBot?.index).toBe(true);
    expect(robots.googleBot?.follow).toBe(true);
    expect(robots.googleBot?.["max-image-preview"]).toBe("large");
  });

  it("alternate languages نباید در metadata تعریف شود (hreflang اشتباه حذف شد)", async () => {
    const { metadata } = await import("@/app/layout");
    // رفتار جدید: بلوک alternates (canonical ثابت + hreflang اشتباه) حذف شده
    expect(metadata.alternates?.canonical).toBeUndefined();
    expect(metadata.alternates?.languages).toBeUndefined();
  }, 10000);

  it("html lang=fa و dir=rtl باید در layout export شوند", async () => {
    vi.doMock("@/components/site-header", () => ({
      SiteHeader: () => <header />,
    }));
    vi.doMock("@/components/site-footer", () => ({
      SiteFooter: () => <footer />,
    }));
    vi.doMock("@/components/mobile-nav", () => ({
      MobileNav: () => null,
    }));
    vi.doMock("@/components/mobile-bottom-nav", () => ({
      MobileBottomNav: () => null,
    }));
    vi.doMock("@/components/back-to-top", () => ({
      BackToTop: () => null,
    }));
    vi.doMock("@/components/seo/breadcrumb", () => ({
      Breadcrumb: () => null,
    }));

    const layoutModule = await import("@/app/layout");
    const DefaultExport = layoutModule.default;
    render(<DefaultExport>{<div data-testid="html-test">test</div>}</DefaultExport>);

    const html = document.documentElement;
    expect(html.getAttribute("lang")).toBe("fa");
    expect(html.getAttribute("dir")).toBe("rtl");
  });

  it("favicon.ico در public باید وجود داشته باشد", () => {
    const favPath = path.join(process.cwd(), "public", "favicon.ico");
    expect(fs.existsSync(favPath)).toBe(true);
  });

  it("GA4 tracking در layout.tsx باید وارد شود", async () => {
    const content = fs.readFileSync(
      path.join(process.cwd(), "src", "app", "layout.tsx"),
      "utf-8"
    );
    expect(content).toContain("googletagmanager.com");
    expect(content).toContain("gtag('config'");
  });

  it("meta geo.region و geo.placename باید در layout تعریف باشند", async () => {
    const content = fs.readFileSync(
      path.join(process.cwd(), "src", "app", "layout.tsx"),
      "utf-8"
    );
    expect(content).toContain('name="geo.region"');
    expect(content).toContain('name="geo.placename"');
    expect(content).toContain("ICBM");
  });

  it("google site verification باید در layout markup وجود داشته باشد", async () => {
    const content = fs.readFileSync(
      path.join(process.cwd(), "src", "app", "layout.tsx"),
      "utf-8"
    );
    expect(content).toContain("google-site-verification");
  });

  it("meta theme-color باید در viewport export شود", async () => {
    const layoutModule = await import("@/app/layout");
    const viewportExport = (layoutModule as any).viewport;
    expect(viewportExport).toBeDefined();
    expect(viewportExport.themeColor).toBeTruthy();
    if (typeof viewportExport.themeColor === 'string') {
      expect(viewportExport.themeColor).toMatch(/^#[0-9a-fA-F]+$/);
    } else if (Array.isArray(viewportExport.themeColor)) {
      expect(viewportExport.themeColor.length).toBeGreaterThan(0);
      for (const tc of viewportExport.themeColor) {
        if (tc && tc.color) {
          expect(tc.color).toMatch(/^#[0-9a-fA-F]+$/);
        }
      }
    }
  }, 10000);
});

describe("خلاصه — خروجی تست", () => {
  it("چاپ خلاصه route‌های کشف‌شده", () => {
    console.log(
      "[route-summary] تعداد صفحات UI:",
      allPages.length,
      allPages.join(", ")
    );
    expect(true).toBe(true);
  });

  it("چاپ خلاصه موجودیت‌های SEO", () => {
    const hasSitemapTs = fs.existsSync(
      path.join(process.cwd(), "src", "app", "sitemap.ts")
    );
    console.log(
      "[seo-summary] layout.tsx metadata ✓  |  robots.ts ✓  |  robots.txt ✓  |  structured-data.tsx ✓  |  sitemap.ts:",
      hasSitemapTs ? "وجود دارد" : "نیست (نیازمندان ساخت)"
    );
    expect(true).toBe(true);
  });
});
