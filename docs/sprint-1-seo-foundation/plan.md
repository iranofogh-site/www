# Sprint Plan — SEO Foundation (Iran Ofogh)

**Sprint:** 1  
**Duration:** 2 weeks  
**Owner:** Remy / Producer  
**Goal:** Establish technical SEO foundation and begin content/system improvements that unlock better indexing, crawling, and AI-mode citation readiness.

---

## Success Criteria
- HTTPS enabled and stable across all pages
- `sitemap.xml` and `robots.txt` in place and validated
- Top 50 products include structured data and richer PDP content
- Core Web Vitals targets met for the homepage and top category pages
- At least 5 internal-linking improvements implemented

---

## Prioritized Tasks

### 1. HTTPS and基础设施验证
**Priority:** High  
**Description:** Confirm HTTPS and site-wide accessibility are correct.  
**Acceptance Criteria:**
- All pages serve over HTTPS without certificate issues
- No mixed-content warnings for major pages

---

### 2. Sitemap and robots
**Priority:** High  
**Description:** Create/update `sitemap.xml` and `robots.txt` and ensure they are accessible and correctly configured.  
**Acceptance Criteria:**
- `sitemap.xml` includes important product/category/article URLs
- `robots.txt` allows crawling and points to the sitemap

---

### 3. Search Console and Webmaster registration
**Priority:** High  
**Description:** Register and verify the site in Google Search Console and Bing Webmaster Tools.  
**Acceptance Criteria:**
- Verification in place
- Property ownership confirmed

---

### 4. Structured data markup
**Priority:** High  
**Description:** Implement schema.org markup for key page types.  
**Acceptance Criteria:**
- Product, Offer, Breadcrumb, and Organization schemas present on key PDPs
- No schema errors in validation tooling

---

### 5. Canonical and duplicate-page cleanup
**Priority:** High  
**Description:** Add canonical tags and reduce duplicate URL exposure.  
**Acceptance Criteria:**
- Canonical tags present on catalog pages
- Major duplicate-content issues resolved

---

### 6. Core Web Vitals optimization
**Priority:** Medium  
**Description:** Improve LCP, INP, and CLS on high-traffic pages.  
**Acceptance Criteria:**
- LCP < 2.5s
- INP < 200ms
- CLS < 0.1

---

### 7. Internal linking improvement
**Priority:** High  
**Description:** Expand contextual internal links between articles, categories, and products.  
**Acceptance Criteria:**
- Each top article links to at least 5 relevant internal pages
- Product pages include at least 2 category/article links

---

## Team Prompt (Author Agent)
```text
We are starting Sprint 1 for Iran Ofogh SEO foundation.
Focus on technical SEO setup: HTTPS stability, sitemap.xml, robots.txt, canonical tags, structured data, and Core Web Vitals improvements.
Do not change app business logic beyond SEO/config files.
```

---

## Notes
- Use this sprint to create momentum with fast, high-impact changes.
- Do not start large content-publishing programs in Sprint 1.
