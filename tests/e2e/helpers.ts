import { test as base, expect, type Page } from '@playwright/test';

export const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:3001';

export const TEST_USER = {
  email: process.env.TEST_USER_EMAIL || 'test@example.com',
  password: process.env.TEST_USER_PASSWORD || 'Test@123456',
};

export const TEST_ADMIN = {
  username: process.env.TEST_ADMIN_USERNAME || 'admin',
  password: process.env.TEST_ADMIN_PASSWORD || 'A1b!C2d@',
};

/** Log in as a regular customer via the user login API */
export async function loginAsUser(page: Page) {
  const response = await page.request.post(`${BASE_URL}/api/user/login`, {
    data: { identifier: TEST_USER.email, password: TEST_USER.password },
  });

  if (!response.ok()) {
    throw new Error(
      `Login failed (${response.status()}). A running dev server + DB seeded with TEST_USER is required.`,
    );
  }

  // Navigate to home after successful login
  await page.goto(BASE_URL);
  await page.waitForLoadState('networkidle');
  return true;
}

/** Log in as admin via the admin login API */
export async function loginAsAdmin(page: Page) {
  const response = await page.request.post(`${BASE_URL}/api/admin/login`, {
    data: { username: TEST_ADMIN.username, password: TEST_ADMIN.password },
  });

  if (response.ok()) {
    // Store admin token from cookies
    const cookies = await page.context().cookies();
    const tokenCookie = cookies.find((c) => c.name === 'admin-token');
    if (!tokenCookie) {
      // Manually set cookie from response if needed
      const body = await response.json();
      if (body.token) {
        await page.context().addCookies([
          { name: 'admin-token', value: body.token, domain: new URL(BASE_URL).hostname, path: '/' },
        ]);
      }
    }
  }

  await page.goto(`${BASE_URL}/admin`);
  await page.waitForLoadState('networkidle');
  return response.ok();
}

/** Navigate to a product detail page (first available product) */
export async function goToProductPage(page: Page) {
  await page.goto(`${BASE_URL}/products`);
  await page.waitForLoadState('networkidle');
  const productLink = page.locator('a[href*="/products/"]').first();
  await productLink.click();
  await page.waitForLoadState('networkidle');
}

/** Add current product to cart */
export async function addToCart(page: Page) {
  const addBtn = page.locator('button:has-text("افزودن به سبد خرید"), button:has-text("خرید"), button[aria-label*="سبد"]').first();
  if (await addBtn.isVisible()) {
    await addBtn.click();
    await page.waitForTimeout(500);
  }
}

/** Apply a discount code on the cart page */
export async function applyDiscount(page: Page, code: string) {
  const discountInput = page.locator('input[placeholder*="تخفیف"], input[aria-label*="کد"]').first();
  if (await discountInput.isVisible()) {
    await discountInput.fill(code);
    await page.locator('button:has-text("اعمال")').first().click();
    await page.waitForTimeout(500);
  }
}

/** Proceed to checkout and fill address */
export async function proceedToCheckout(page: Page) {
  const checkoutBtn = page.locator('button:has-text("تسویه"), button:has-text("نهایی"), a:has-text("تسویه")').first();
  if (await checkoutBtn.isVisible()) {
    await checkoutBtn.click();
    await page.waitForLoadState('networkidle');
  }
}
