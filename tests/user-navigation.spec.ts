import { test, expect, type Page } from "@playwright/test";
import { BASE_URL, TEST_USER } from "./e2e/helpers";

const TABS = [
  { id: "profile", label: "پروفایل" },
  { id: "orders", label: "سفارش‌ها" },
  { id: "addresses", label: "آدرس‌ها" },
  { id: "notifications", label: "اعلان‌ها" },
  { id: "activity", label: "فعالیت" },
] as const;

async function openUserPanel(page: Page) {
  const res = await page.request.post(`${BASE_URL}/api/user/login`, {
    data: { identifier: TEST_USER.email, password: TEST_USER.password },
  });
  if (!res.ok()) {
    throw new Error(
      `Login failed (${res.status()}). A running dev server + DB seeded with TEST_USER is required to execute this spec.`
    );
  }
  await page.goto(`${BASE_URL}/user`);
  await page.waitForLoadState("networkidle");
  await expect(page.getByTestId("user-tab-profile")).toBeVisible();
}

test.describe("ناحیه کاربری — ناوبری تب‌ها (User Panel Tab Navigation)", () => {
  test.beforeEach(async ({ page }) => {
    await openUserPanel(page);
  });

  test("کلیک روی تب‌ها بخش صحیح را نمایش می‌دهد و تب فعال برجسته می‌شود", async ({ page }) => {
    for (const tab of TABS) {
      const trigger = page.getByTestId(`user-tab-${tab.id}`);
      const panel = page.getByTestId(`user-panel-${tab.id}`);

      await trigger.click();

      await expect(panel).toBeVisible();
      await expect(trigger).toHaveAttribute("data-state", "active");

      if (tab.id !== "profile") {
        await expect(page.getByTestId("user-panel-profile")).toBeHidden();
      }
    }
  });

  test("بخش پروفایل محتوای اطلاعات شخصی دارد", async ({ page }) => {
    await expect(page.getByTestId("user-panel-profile")).toBeVisible();
    await expect(page.getByText("اطلاعات شخصی")).toBeVisible();
    await expect(page.getByTestId("user-tab-profile")).toHaveAttribute("data-state", "active");
  });

  test("بخش سفارش‌ها محتوای سفارش‌های من دارد", async ({ page }) => {
    await page.getByTestId("user-tab-orders").click();
    await expect(page.getByTestId("user-panel-orders")).toBeVisible();
    await expect(page.getByText("سفارش‌های من")).toBeVisible();
    await expect(page.getByTestId("user-tab-orders")).toHaveAttribute("data-state", "active");
  });

  test("بخش آدرس‌ها محتوای آدرس‌های من دارد", async ({ page }) => {
    await page.getByTestId("user-tab-addresses").click();
    await expect(page.getByTestId("user-panel-addresses")).toBeVisible();
    await expect(page.getByText("آدرس‌های من")).toBeVisible();
    await expect(page.getByTestId("user-tab-addresses")).toHaveAttribute("data-state", "active");
  });

  test("بخش اعلان‌ها محتوای تنظیمات اعلان دارد", async ({ page }) => {
    await page.getByTestId("user-tab-notifications").click();
    await expect(page.getByTestId("user-panel-notifications")).toBeVisible();
    await expect(page.getByText("تنظیمات اعلان")).toBeVisible();
    await expect(page.getByTestId("user-tab-notifications")).toHaveAttribute("data-state", "active");
  });

  test("بخش فعالیت محتوای علاقه‌مندی‌های اخیر دارد", async ({ page }) => {
    await page.getByTestId("user-tab-activity").click();
    await expect(page.getByTestId("user-panel-activity")).toBeVisible();
    await expect(page.getByText("علاقه‌مندی‌های اخیر")).toBeVisible();
    await expect(page.getByTestId("user-tab-activity")).toHaveAttribute("data-state", "active");
  });

  test("ویرایش پروفایل: پر کردن نام و ذخیره با موفقیت انجام می‌شود", async ({ page }) => {
    const panel = page.getByTestId("user-panel-profile");
    await expect(panel).toBeVisible();

    const nameInput = panel.locator("input").first();
    await nameInput.fill("کاربر تست خودکار");
    await panel.getByRole("button", { name: "ذخیره تغییرات" }).click();

    await expect(page.getByText("پروفایل به‌روزرسانی شد")).toBeVisible({ timeout: 10000 });
  });

  test("مدیریت آدرس‌ها: افزودن آدرس جدید", async ({ page }) => {
    await page.getByTestId("user-tab-addresses").click();
    const panel = page.getByTestId("user-panel-addresses");
    await expect(panel).toBeVisible();

    const uniqueLabel = `آدرس تست ${Date.now()}`;
    const formInputs = panel.locator("input, textarea");
    await formInputs.nth(0).fill(uniqueLabel);
    await formInputs.nth(1).fill("تهران");
    await formInputs.nth(2).fill("خیابان آزادی، پلاک ۱۲");
    await formInputs.nth(3).fill("1234567890");

    await panel.getByRole("button", { name: "افزودن آدرس" }).click();
    await expect(panel.getByText(uniqueLabel, { exact: true })).toBeVisible({ timeout: 10000 });
  });

  test("مدیریت آدرس‌ها: حذف آدرس", async ({ page }) => {
    await page.getByTestId("user-tab-addresses").click();
    const panel = page.getByTestId("user-panel-addresses");

    const uniqueLabel = `آدرس حذفی ${Date.now()}`;
    const formInputs = panel.locator("input, textarea");
    await formInputs.nth(0).fill(uniqueLabel);
    await formInputs.nth(1).fill("اصفهان");
    await formInputs.nth(2).fill("خیابان چهارباغ");
    await formInputs.nth(3).fill("0987654321");

    await panel.getByRole("button", { name: "افزودن آدرس" }).click();
    const labelLocator = panel.getByText(uniqueLabel, { exact: true });
    await expect(labelLocator).toBeVisible({ timeout: 10000 });

    const row = labelLocator.locator('xpath=ancestor::div[contains(@class, "items-start")]');
    await row.locator("button:has(svg.lucide-trash-2)").click();
    await expect(labelLocator).toBeHidden({ timeout: 10000 });
  });

  test("تنظیمات اعلان: تغییر وضعیت یک سوییچ", async ({ page }) => {
    await page.getByTestId("user-tab-notifications").click();
    const panel = page.getByTestId("user-panel-notifications");

    const firstSwitch = panel.getByRole("switch").first();
    await expect(firstSwitch).toBeVisible();
    const before = await firstSwitch.getAttribute("aria-checked");
    await firstSwitch.click();
    await expect(firstSwitch).toHaveAttribute("aria-checked", before === "true" ? "false" : "true");
  });

  test("بخش فعالیت: بخش‌های علاقه‌مندی و بازدیدهای اخیر را نمایش می‌دهد", async ({ page }) => {
    await page.getByTestId("user-tab-activity").click();
    const panel = page.getByTestId("user-panel-activity");
    await expect(panel).toBeVisible();

    await expect(panel.getByText("علاقه‌مندی‌های اخیر")).toBeVisible();
    await expect(panel.getByText("بازدیدهای اخیر")).toBeVisible();
  });
});
