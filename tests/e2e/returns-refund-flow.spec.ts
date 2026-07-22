import { test, expect } from '@playwright/test';
import { BASE_URL, TEST_USER, TEST_ADMIN } from './helpers';

test.describe('فرآیند ۷: مرجوعی کالا و بازپرداخت (Returns & Refund Flow)', () => {
  test('۷.۱ - ثبت درخواست مرجوعی توسط کاربر', async ({ page }) => {
    // Login as user
    await page.request.post(`${BASE_URL}/api/user/login`, {
      data: { identifier: TEST_USER.email, password: TEST_USER.password },
    });

    // Navigate to user orders
    await page.goto(`${BASE_URL}/user/orders`);
    await page.waitForLoadState('networkidle');

    // Find a delivered order and request return
    const returnBtn = page.locator('button:has-text("مرجوعی"), a:has-text("بازگشت"), button:has-text("بازگردانی")').first();
    if (await returnBtn.isVisible()) {
      await returnBtn.click();
      await page.waitForLoadState('networkidle');

      // Fill return form
      const reasonBox = page.locator('textarea, select').first();
      if (await reasonBox.isVisible()) {
        await reasonBox.fill('معیوب بودن محصول');

        const submitBtn = page.locator('button[type="submit"]').first();
        await submitBtn.click();
        await page.waitForTimeout(500);

        // Status should change to "pending review"
        const pendingMsg = page.locator('text=در انتظار بررسی, text=در انتظار تایید').first();
        await expect(pendingMsg).toBeVisible();
      }
    }
  });

  test('۷.۲ - تأیید درخواست مرجوعی توسط ادمین', async ({ page }) => {
    // Login as admin
    await page.request.post(`${BASE_URL}/api/admin/login`, {
      data: { username: TEST_ADMIN.username, password: TEST_ADMIN.password },
    });

    // Navigate to admin returns page
    await page.goto(`${BASE_URL}/admin/returns`);
    await page.waitForLoadState('networkidle');

    // Approve a return request
    const approveBtn = page.locator('button:has-text("تایید"), button:has-text("approve")').first();
    if (await approveBtn.isVisible()) {
      await approveBtn.click();
      await page.waitForTimeout(500);

      // Success notification
      const successMsg = page.locator('[role="status"], [data-sonner-toast]').first();
      await expect(successMsg).toBeVisible();

      // Status should show "approved"
      const approved = page.locator('text=تایید شده').first();
      await expect(approved).toBeVisible();
    }
  });

  test('۷.۳ - رد درخواست مرجوعی توسط ادمین', async ({ page }) => {
    await page.request.post(`${BASE_URL}/api/admin/login`, {
      data: { username: TEST_ADMIN.username, password: TEST_ADMIN.password },
    });

    await page.goto(`${BASE_URL}/admin/returns`);
    await page.waitForLoadState('networkidle');

    // Reject a return request
    const rejectBtn = page.locator('button:has-text("رد"), button:has-text("reject")').first();
    if (await rejectBtn.isVisible()) {
      await rejectBtn.click();
      await page.waitForTimeout(300);

      // Dialog for rejection reason may appear
      const confirmBtn = page.locator('button:has-text("تأیید"), button:has-text("بله"), button:has-text("رد")').first();
      if (await confirmBtn.isVisible()) {
        await confirmBtn.click();
        await page.waitForTimeout(500);
      }

      // Status should update or notification appears
      const rejected = page.locator('text=رد شده, text=rejected').first();
      const successMsg = page.locator('[role="status"], [data-sonner-toast]').first();
      expect(await rejected.isVisible() || await successMsg.isVisible()).toBeTruthy();
    }
  });
});
