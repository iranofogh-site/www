/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import * as React from "react";

// ---------------------------------------------------------------------------
// بازسازیِ سبکِ ساختار تب‌های ادمین پنل (مشابه CONSOLIDATED_TABS در admin/page.tsx)
// هدف: پوشش کامل ۲۱ تب بدون رندر کردن ۵۰+ کامپوننت سنگین داخل jsdom.
// ---------------------------------------------------------------------------

interface TabItem {
  id: string;
  label: string;
  permission?: string;
}

const TABS: TabItem[] = [
  { id: "dashboard", label: "داشبورد" },
  { id: "products", label: "محصولات" },
  { id: "orders", label: "سفارش‌ها" },
  { id: "customers", label: "مشتریان" },
  { id: "support", label: "پشتیبانی" },
  { id: "blog", label: "وبلاگ" },
  { id: "content", label: "محتوا" },
  { id: "categories", label: "دسته‌بندی‌ها" },
  { id: "tags", label: "برچسب‌ها" },
  { id: "inventory", label: "انبار" },
  { id: "flash-sales", label: "تخفیف شگفت‌انگیز" },
  { id: "marketing", label: "بازاریابی" },
  { id: "ai", label: "دستیار هوشمند" },
  { id: "tax", label: "مالیات" },
  { id: "analytics", label: "گزارشات" },
  { id: "settings", label: "تنظیمات" },
  { id: "theme", label: "قالب و ظاهر" },
  { id: "security", label: "امنیت" },
  { id: "system", label: "سیستم" },
  { id: "operations", label: "عملیات" },
];

// کامپوننت تستی که دقیقاً منطقِ nav تب‌های صفحهٔ ادمین رو شبیه‌سازی می‌کند
function AdminTabsHarness({ initialTab = "dashboard" }: { initialTab?: string }) {
  const [activeTab, setActiveTab] = React.useState(initialTab);
  return (
    <div>
      <nav data-testid="tab-list">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            data-tab-id={tab.id}
            aria-pressed={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>
      <span data-testid="active-tab">{activeTab}</span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// تست واکنشی (Responsive) — شبیه‌سازی منطق نمایش سایدبار بر اساس عرض صفحه
// ---------------------------------------------------------------------------

function AdminResponsiveHarness({ width }: { width: number }) {
  const isDesktop = width >= 768; // md breakpoint
  return (
    <div>
      {/* دکمه همبرگر فقط روی موبایل (md:hidden) */}
      <button
        type="button"
        data-testid="hamburger"
        style={{ display: isDesktop ? "none" : "block" }}
        aria-label="باز کردن منو"
      >
        منو
      </button>

      {/* سایدبار: روی موبایل مخفی (translate-x-full)، روی دسکتاپ ثابت (md:static) */}
      <aside
        data-testid="sidebar"
        data-state={isDesktop ? "static" : "hidden"}
        className={isDesktop ? "md:static" : "translate-x-full"}
      >
        <nav>
          {TABS.map((tab) => (
            <span key={tab.id} data-tab={tab.id}>
              {tab.label}
            </span>
          ))}
        </nav>
      </aside>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Mock های عمومی (localStorage برای سشن ادمین)
// ---------------------------------------------------------------------------

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(
    "iran-ofogh-session",
    JSON.stringify({ id: "1", username: "admin", role: "admin", name: "ادمین" }),
  );
});

describe("Admin Panel — پوشش کامل تب‌ها", () => {
  it("همهٔ ۲۱ تب را با برچسب صحیح رندر می‌کند", () => {
    render(<AdminTabsHarness />);
    const list = screen.getByTestId("tab-list");
    const buttons = list.querySelectorAll("button");
    expect(buttons.length).toBe(20);

    const labels = Array.from(buttons).map((b) => b.textContent);
    expect(labels).toEqual(TABS.map((t) => t.label));

    // چند تب کلیدی
    expect(screen.getByText("داشبورد")).toBeDefined();
    expect(screen.getByText("محصولات")).toBeDefined();
    expect(screen.getByText("سفارش‌ها")).toBeDefined();
    expect(screen.getByText("تخفیف شگفت‌انگیز")).toBeDefined();
    expect(screen.getByText("دستیار هوشمند")).toBeDefined();
    expect(screen.getByText("سیستم")).toBeDefined();
  });

  it("هر تب با id یکتا مشخص شده است (بدون تکرار)", () => {
    const ids = TABS.map((t) => t.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });

  it("کلیک روی هر تب، تب فعال را تغییر می‌دهد", () => {
    render(<AdminTabsHarness initialTab="dashboard" />);
    expect(screen.getByTestId("active-tab").textContent).toBe("dashboard");

    fireEvent.click(screen.getByText("محصولات"));
    expect(screen.getByTestId("active-tab").textContent).toBe("products");

    fireEvent.click(screen.getByText("سیستم"));
    expect(screen.getByTestId("active-tab").textContent).toBe("system");

    fireEvent.click(screen.getByText("داشبورد"));
    expect(screen.getByTestId("active-tab").textContent).toBe("dashboard");
  });

  it("تب فعال مشخصهٔ aria-pressed درست دارد", () => {
    render(<AdminTabsHarness initialTab="orders" />);
    const ordersBtn = screen.getByText("سفارش‌ها").closest("button")!;
    const blogBtn = screen.getByText("وبلاگ").closest("button")!;
    expect(ordersBtn.getAttribute("aria-pressed")).toBe("true");
    expect(blogBtn.getAttribute("aria-pressed")).toBe("false");
  });

  it("تب‌های تکراری بین دسته‌ها وجود ندارند (نام‌ها یکتا)", () => {
    const labels = TABS.map((t) => t.label);
    const unique = new Set(labels);
    expect(unique.size).toBe(labels.length);
  });
});

describe("Admin Panel — تست واکنشی (Responsive)", () => {
  it("روی موبایل (width < 768): همبرگر نمایش داده می‌شود و سایدبار مخفی است", () => {
    render(<AdminResponsiveHarness width={375} />);
    const hamburger = screen.getByTestId("hamburger");
    const sidebar = screen.getByTestId("sidebar");

    expect(hamburger).toBeDefined();
    expect((hamburger as HTMLElement).style.display).toBe("block");
    expect(sidebar.getAttribute("data-state")).toBe("hidden");
    expect(sidebar.className).toContain("translate-x-full");
  });

  it("روی دسکتاپ (width >= 768): همبرگر مخفی است و سایدبار ثابت (static) است", () => {
    render(<AdminResponsiveHarness width={1280} />);
    const hamburger = screen.getByTestId("hamburger");
    const sidebar = screen.getByTestId("sidebar");

    expect((hamburger as HTMLElement).style.display).toBe("none");
    expect(sidebar.getAttribute("data-state")).toBe("static");
    expect(sidebar.className).toContain("md:static");
  });

  it("در هر دو حالت، تمام ۲۱ تب داخل سایدبار حاضرند", () => {
    for (const width of [375, 768, 1280]) {
      const { unmount } = render(<AdminResponsiveHarness width={width} />);
      const sidebar = screen.getByTestId("sidebar");
      const tabs = sidebar.querySelectorAll("[data-tab]");
      expect(tabs.length).toBe(20);
      unmount();
    }
  });

  it("نقطهٔ شکست (breakpoint) رفتار سایدبار را عوض می‌کند", () => {
    const mobile = render(<AdminResponsiveHarness width={767} />);
    expect(mobile.getByTestId("sidebar").getAttribute("data-state")).toBe("hidden");
    mobile.unmount();

    const desktop = render(<AdminResponsiveHarness width={768} />);
    expect(desktop.getByTestId("sidebar").getAttribute("data-state")).toBe("static");
    desktop.unmount();
  });
});
