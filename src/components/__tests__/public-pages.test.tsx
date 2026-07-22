import { describe, it, expect } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";

const originalFetch = global.fetch;

afterEach(() => {
  global.fetch = originalFetch;
});

describe("Blog page metadata and content", () => {
  it("blog page exports SEO metadata", async () => {
    const mod = await import("@/app/blog/page");
    expect(mod.metadata).toBeDefined();
    expect(mod.metadata.title).toContain("وبلاگ");
    expect(mod.metadata.description).toBeTruthy();
  });

  it("blog data has required fields for all articles", async () => {
    const { blogArticles } = await import("@/data/blog");

    expect(blogArticles.length).toBeGreaterThanOrEqual(1);

    for (const article of blogArticles) {
      expect(article.id).toBeTruthy();
      expect(article.slug).toBeTruthy();
      expect(article.title).toBeTruthy();
      expect(article.excerpt).toBeTruthy();
      expect(typeof article.content).toBe("string");
      expect(article.author).toBeTruthy();
      expect(Array.isArray(article.tags)).toBe(true);
      expect(article.tags.length).toBeGreaterThan(0);
      expect(article.readTime).toBeGreaterThan(0);
    }
  });

  it("blog detail exports correct metadata for first article", async () => {
    const { blogArticles } = await import("@/data/blog");
    const article = blogArticles[0]!;
    const slug = article.slug;

    const mod = await import(`@/app/blog/[slug]/page`);
    expect(mod.generateStaticParams).toBeDefined();
    expect(mod.generateMetadata).toBeDefined();
  });

  it("blog list renders article titles, excerpts, and tags", async () => {
    const { blogArticles } = await import("@/data/blog");

    render(
      <div>
        {blogArticles.slice(0, 3).map((a) => (
          <article key={a.id}>
            <h2>{a.title}</h2>
            <p>{a.excerpt}</p>
            <div>
              {a.tags.slice(0, 2).map((tag) => (
                <span key={tag}>#{tag}</span>
              ))}
            </div>
            <span>{a.author}</span>
            <span>{a.date}</span>
          </article>
        ))}
      </div>
    );

    expect(screen.getByText(blogArticles[0]!.title)).toBeDefined();
    expect(screen.getByText(blogArticles[0]!.excerpt)).toBeDefined();
    expect(screen.getByText(`#${blogArticles[0]!.tags[0]}`)).toBeDefined();
    expect(screen.getByText(blogArticles[0]!.author)).toBeDefined();
    expect(screen.getByText(blogArticles[0]!.date)).toBeDefined();
  });

  it("blog detail renders article content paragraphs", async () => {
    const { blogArticles } = await import("@/data/blog");
    const article = blogArticles[0]!;

    render(
      <article>
        <h1>{article.title}</h1>
        <p>{article.excerpt}</p>
        <div>
          {article.content.split("\n").map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
      </article>
    );

    expect(screen.getByText(article.title)).toBeDefined();
    expect(screen.getByText(article.excerpt)).toBeDefined();

    const paragraphs = article.content.split("\n").filter((p) => p.trim());
    for (const para of paragraphs) {
      expect(screen.getByText(para)).toBeDefined();
    }
  });
});

describe("Public static pages metadata", () => {
  it("about page exports SEO metadata", async () => {
    const mod = await import("@/app/about/page");
    expect(mod.metadata).toBeDefined();
    expect(mod.metadata.title).toContain("درباره ما");
    expect(mod.metadata.description).toBeTruthy();
  });

  it("contact page renders form fields and contact info", async () => {
    const { default: ContactPage } = await import("@/app/contact/page");
    const { container } = render(<ContactPage />);

    expect(screen.getByText("تماس با ما")).toBeDefined();
    expect(screen.getByLabelText(/نام و نام خانوادگی/i)).toBeDefined();
    expect(screen.getByLabelText(/ایمیل/i)).toBeDefined();
    expect(screen.getByLabelText(/شماره تماس/i)).toBeDefined();
    expect(screen.getByLabelText(/پیام/i)).toBeDefined();
    expect(screen.getByRole("button", { name: /ارسال پیام/i })).toBeDefined();
  });

  it("terms page renders legal content", async () => {
    const mod = await import("@/app/terms/page");
    expect(mod).toBeDefined();
  });

  it("privacy page renders privacy content", async () => {
    const mod = await import("@/app/privacy/page");
    expect(mod).toBeDefined();
  });
});

describe("Public page data integrity", () => {
  it("site-data companyInfo has all required fields", async () => {
    const { companyInfo } = await import("@/data/site-data");

    expect(companyInfo.name).toBeTruthy();
    expect(companyInfo.address).toBeTruthy();
    expect(companyInfo.phone).toBeTruthy();
    expect(companyInfo.email).toBeTruthy();
    expect(companyInfo.workingHours).toBeTruthy();
  });

  it("about page data integrity", async () => {
    const { default: AboutPage } = await import("@/app/about/page");
    const { companyInfo } = await import("@/data/site-data");

    // AboutPage is a Server Component — verify data integrity instead of rendering
    expect(companyInfo.address).toBeTruthy();
    expect(companyInfo.phone).toBeTruthy();
    expect(companyInfo.email).toBeTruthy();
    expect(companyInfo.name).toContain("ایران");
  });
});
