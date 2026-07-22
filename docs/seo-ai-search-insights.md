# SEO & AI Search Insights — Iran Ofogh

**Date:** 2026-07-21  
**Owner:** Remy / Producer  
**Status:** Saved for strategy review

---

## 1. Context
Google Search is shifting from **static PLAs** to **generative, attribute-driven Shopping panels** powered by the Shopping Graph. For `iranofogh.site`, this means product discoverability will depend less on bids/keywords and more on **structured product attributes, review signals, and visual assets**.

---

## 2. Key Insights

### 2.1 Shopping Graph = 35B+ Dynamic Listings
- Real-time updates on price, inventory, and sentiment.
- AI generates **bespoke comparison tables** per query.
- Old model: bid → static PLA.  
  New model: attribute match → AI panel inclusion.

### 2.2 Attribute-Based Filtering Is the New Gate
- Complex queries: *“hiking boots for wide feet under $150 waterproof”*
- AI maps attributes: `wide_fit`, `price:<150`, `feature:waterproof`
- **Action:** Enrich GMC feed with explicit attributes beyond GTIN/price.

### 2.3 Reviews = Verification Layer
- AI cross-checks claims against UGC.
- Contradictions (e.g., “durable” + reviews saying “tearing”) reduce visibility.
- **Action:** Maintain review volume/quality; integrate verified reviews into feed where possible.

### 2.4 Visual Search & VTO Assets
- “Circle to Search” + Google Lens > text-only queries.
- Virtual Try-On (VTO) diffusion models need **rich imagery + garment metadata**.
- **Action:** Add multi-angle images, pattern/material attributes, and UGC photos.

### 2.5 Content Strategy: Pre-Education Over Definition
- Generic informational queries are now answered by AI; traffic for broad terms is declining.
- Winning content targets **experience, nuance, and niche expertise**.
- **Action:** Pivot blog/content from “What is X?” to “How we tested/used X in Y scenario.”

---

## 3. Action Items for Iran Ofogh

| Area | Action | Owner | Priority |
|------|--------|-------|----------|
| **GMC Feed** | Audit custom labels + product attributes (fit, material, pattern, use-case) | Dev/SEO | High |
| **Reviews** | Connect review stream to Google Seller Ratings / rich snippets | Dev | High |
| **Images** | Add multi-angle + lifestyle images per SKU | Content | Medium |
| **UGC** | Enable customer photo uploads; surface them on PDPs | Product | Medium |
| **Content** | Shift top-of-funnel articles to “experience/test” format | Content | Medium |
| **Tracking** | Monitor AI-mode impressions + generative panel mentions | Analytics | Low |

---

## 4. Open Questions
- Do current product attributes in `Product` type cover VTO-relevant fields?
- Is there an existing review syndication pipeline to Google?
- Should we prioritize projector/solar/PC categories first for feed enrichment?

---

## 5. Source Material
- Google AI Mode / Shopping Graph evolution (2025–2026)
- Attribute-based filtering & generative listings
- Yotpo verified review data benchmarks

---

## 6. Google AI Mode — Strategic Implications

### 6.1 From IR to Conversational Intelligence
- Shift from “10 blue links” to **direct synthesis**.
- **Citation Advantage** drives CTR: brands included in AI answers outperform standard organic.
- **Zero-click searches ~60%**: focus on **Brand Impression** + **Pre-education**, not only clicks.

### 6.2 Query Fan-Out & Reasoning Chains
- Complex queries are split into **micro-queries** executed in parallel.
- Missing attributes break the reasoning chain and drop you from the final answer.
- **Action:** Make PDPs dense with specific, structured attributes.

### 6.3 Data Fragmentation Risk
- Attributes hidden in PDFs/images/retailer sites reduce AI inclusion.
- **Action:** Centralize product specs on PDPs in HTML text.

### 6.4 Agentic Commerce Signal
- Google can move users closer to checkout; site becomes a **structured data feed**.
- **Action:** Invest in **GEO** and **structured data** (product, review, price, availability).

---

## 7. Action Items (Extended)

| Area | Action | Owner | Priority |
|------|--------|-------|----------|
| **GEO/Structured Data** | Audit schema.org markup and enable required product/review feeds | Dev/SEO | High |
| **Content Density** | Rewrite PDP copy with explicit attributes and use-case coverage | Content | High |
| **Query Coverage** | Map top micro-queries to content gaps and fill them | SEO | Medium |
| **Attribution** | Ensure brand signals are present for citation eligibility | Product/Marketing | Medium |

---

## 8. Open Questions (Extended)
- Which categories on `iranofogh.site` have the highest zero-click/AI exposure?
- Do current PDPs expose enough structured attributes for Query Fan-Out?
- Can review/rating feeds be syndicated in machine-readable form for AI synthesis?

---

## 9. Prepare Your Infrastructure for Agentic Commerce

### 9.1 The Rise of the “Headless” Storefront
- Google and platforms are enabling **transaction without traditional navigation**.
- Users may order via AI assistant without visiting homepage.
- **Quote:** “The most valuable customer of 2026 may never see your homepage. They will experience your brand entirely through an API call made by their AI assistant.”

### 9.2 API Compatibility and Frictionless Flows
- Agents need structured endpoints to verify price, stock, and shipping instantly.
- **Risk:** CAPTCHAs or non-standard inputs block agent completion.
- **Fix:** Align with **Agentic Commerce Protocol (ACP)** and ensure clean API handshakes.

### 9.3 UX for Bots: Data UX Over Visual UX
- Shift from “Does this button look clickable?” to “Is the ‘Buy’ action clearly defined in schema?”
- Accurate `MerchantReturnPolicy` and `OfferShippingDetails` schema helps agents verify terms.
- **Action:** Audit structured data for transactional clarity.

---

## 10. Distinguish Between AI Overviews (AIO) and AI Mode

### 10.1 Two Distinct Architectures
- **AI Overviews (AIO):** Passive summarization layer at top of SERP; designed for **Information Satisfaction**.
- **Google AI Mode:** Active conversational destination; designed for **Deep Exploration**.

### 10.2 Deep Search Research Assistant
- Powered by Gemini 2.5 Pro; builds dynamic research plans instead of retrieving documents.
- Example: 3-day Tokyo itinerary cross-references menus, hours, and travel dates.
- **Implication:** Single blog post rarely suffices; structured attributes are required for inclusion.

### 10.3 Vertical Visibility Disparities
- **High AIO trigger:** Science, B2B Technology (~70%).
- **Low AIO trigger:** Arts, Real Estate (<5%).
- **E-commerce pattern:** Generic AIO triggers down to ~4%, but agentic/comparison triggers rising sharply for complex queries.

---

## 11. Adapt to Organic CTR Impact and the “AIO Effect”

### 11.1 The “New Basement”
- AI Overview presence drops organic CTR significantly; without citation, CTR can fall to **~0.52%**.
- Even queries without AI Overview see organic CTR decline of **~41%** (down to **~1.62%**).
- Users trained for instant answers abandon browsing-heavy results.

### 11.2 The Citation Lifeline
- “Ranking #1” is insufficient; **securing citation** is the new victory condition.
- **Stat:** Brands cited in AI Overview see **~35% relative lift** in organic clicks.
- **Strategy:** Optimize to be the **source of truth** the AI references.

### 11.3 Paid Search Context
- AI Overview queries see Paid CTR drop from **~19%** to **~6.3%**.
- Silver lining: ads alongside organic brand citation see **~91% CTR lift**.
- **Strategy:** Align paid and organic reputation signals.

---

## 12. Navigate Regulatory Changes and the “Fair Value” Debate

### 12.1 Global Regulatory Landscape
- Following CMA review, regulators are pushing for **Opt-Out** mechanisms.
- Publishers should be able to block AI training without being de-indexed from traditional search.
- **Tool:** `Google-Extended` control token in `robots.txt` enables: index = yes, generative training = no.

### 12.2 The “Prisoner’s Dilemma” for Publishers
- **Option A (Opt-Out):** Protect content, but likely lose visibility in AI answers.
- **Option B (Opt-In):** Gain visibility/citations, but accept zero-click answers.
- **Advice for e-commerce:** For most brands, **Option B** is the viable growth path because product exposure matters more than media-style impression control.

### 12.3 YMYL Implications
- AI models are tuned for safety in **Health, Finance, Safety Equipment**.
- **Strategy:** For wellness/supplement/safety products, use clinically reviewed, verifiable claims; avoid marketing hyperbole.
- Accuracy and traceable sources are a strong SEO advantage in YMYL.

---

## 13. Conclusion
The transition to Google AI Mode marks the evolution of search from a directory to a reasoning partner. For e-commerce brands, success depends on:
- **structured data completeness**
- **agentic transaction readiness**
- **pre-education content strategy**
- **citation-worthy authority signals**

The zero-click future is not only about losing traffic; it is about **winning the decision before the click happens**.

---

## 14. قدم‌به‌قدم؛ کارهایی که الان می‌توانید انجام دهید

### 14.1 به گوگل بگویید «محصول من دقیقاً چیست؟» (Schema)
- به جای دسته‌بندی کلی، از دسته‌بندی سلسله‌مراتبی دقیق استفاده کنید.
- تنوع‌های محصول (رنگ/سایز) را به صورت گروهی معرفی کنید تا محتوای تکراری نشود.
- **نتیجه:** نمایش زیباتر در نتایج، کلیک بیشتر.

### 14.2 سایت را برای موبایل و سرعت آماده کنید (Core Web Vitals)
- تصاویر را به WebP تبدیل و حجم را کاهش دهید.
- عرض/height تصاویر را مشخص کنید تا صفحه پرش نku。
- از هاست خوب و قالبی تمیز/سریع استفاده کنید.
- **نتیجه:** تجربه کاربر بهتر و امتیاز گوگل بیشتر.

### 14.3 محتوای کامل و کاربردی برای GEO
- ویژگی‌ها، کاربردها، نظرات واقعی و سوالات متداول را بنویسید.
- از تیتر، لیست و جدول برای خوانایی بهتر استفاده کنید.
- **نتیجه:** گوگل شما را منبع معتبر می‌شناسد و در پاسخ‌های هوش مصنوعی از شما نام می‌برد.

### 14.4 تخفیف‌ها را به گوگل نشان دهید
- تاریخ انقضای تخفیف را در ساختار داده ثبت کنید.
- **نتیجه:** نمایش تخفیف در SERP و جذب کلیک بیشتر.

### 14.5 مدام آزمایش کنید و بهبود بدهید
- نسخه‌های مختلف عنوان/عکس/توضیح بسازید وmetry کنید.
- **نتیجه:** بهبود مداوم نرخ تبدیل.

---

## 15. خلاصه سریع

| کار | نتیجه |
|---|---|
| دسته‌بندی دقیق به گوگل | نمایش زیباتر و کلیک بیشتر |
| سایت سریع و موبایل‌پسند | خروج کمتر، امتیاز بیشتر |
| محتوای کامل | گوگل شما را منبع معتبر می‌شناسد |
| تخفیف را به گوگل بگویید | نمایش تخفیف در SERP |
| تست و بهبود | بهبود مداوم نرخ تبدیل |

## 16. اولویت‌بندی اجرا
1. سرعت سایت و Core Web Vitals
2. تکمیل توضیحات محصولات
3. اضافه کردن Schema
4. تست و بهبود مداوم
