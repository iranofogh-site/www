import { test, expect } from '@playwright/test';
import { BASE_URL, TEST_ADMIN } from './helpers';

async function loginAdmin(page: any) {
  const res = await page.request.post(`${BASE_URL}/api/admin/login`, {
    data: { username: TEST_ADMIN.username, password: TEST_ADMIN.password },
  });
  const body = await res.json().catch(() => ({} as any));
  if (body.token) {
    await page.context().addCookies([
      { name: 'admin-token', value: body.token, domain: new URL(BASE_URL).hostname, path: '/' },
    ]);
  }
  await page.addInitScript(
    (sess: any) => {
      localStorage.setItem('iran-ofogh-session', JSON.stringify(sess));
    },
    { id: '1', username: TEST_ADMIN.username, role: 'admin', name: TEST_ADMIN.username },
  );
  await page.goto(`${BASE_URL}/admin`);
  await page.waitForLoadState('networkidle');
}

async function ensureOrderViaApi() {
  const payload = {
    customerName: `Customer ${Date.now()}`,
    customerPhone: '09123456789',
    customerEmail: `order${Date.now()}@example.com`,
    address: 'Test address',
    city: 'Tehran',
    postalCode: '1234567890',
    notes: 'Test order notes',
    items: [{ id: 'p1', name: 'Test product', price: 1000000, qty: 1 }],
    subtotal: 1000000,
    discount: 0,
    shipping: 0,
    total: 1000000,
    paymentMethod: 'cod',
  };

  const res = await fetch(`${BASE_URL}/api/admin/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`create order failed: ${res.status} ${err}`);
  }

  const data = (await res.json()) as { order: { id: string } };
  return data.order.id;
}

test.describe('ثبت/ویرایش/حذف سفارشات در پنل ادمین', () => {
  test('ویرایش وضعیت سفارش از طریق UI ادمین', async ({ page }) => {
    await loginAdmin(page);

    const orderId = await ensureOrderViaApi();

    await page.getByRole('button', { name: 'سفارش‌ها', exact: true }).click();
    await expect(page.locator('header h1')).toHaveText('سفارش‌ها');

    const row = page.locator('table tbody tr', { hasText: orderId });
    await expect(row).toBeVisible({ timeout: 15000 });

    await row.getByRole('button', { name: 'مشاهده' }).click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible({ timeout: 10000 });

    const select = dialog.getByLabel('وضعیت فعلی:').locator('..').getByRole('combobox');
    await expect(select).toBeVisible();

    await select.selectOption('delivered');
    await expect(page.getByText('وضعیت سفارش به‌روزرسانی شد')).toBeVisible({ timeout: 10000 });

    const badge = row.locator('[data-slot="badge"]');
    await expect(badge).toHaveText('تحویل شده');
  });

  test('ثبت سفارش جدید از طریق API ادمین', async ({ page }) => {
    await loginAdmin(page);

    const orderId = await ensureOrderViaApi();

    await page.getByRole('button', { name: 'سفارش‌ها', exact: true }).click();
    await expect(page.locator('header h1')).toHaveText('سفارش‌ها');

    await expect(page.locator('table tbody tr', { hasText: orderId })).toBeVisible({ timeout: 15000 });
  });

  test('ویرایش سفارش از طریق API ادمین', async ({ page }) => {
    await loginAdmin(page);

    const orderId = await ensureOrderViaApi();

    const res = await fetch(`${BASE_URL}/api/admin/orders/${orderId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'shipped' }),
    });

    expect(res.ok()).toBe(true);

    await page.getByRole('button', { name: 'سفارش‌ها', exact: true }).click();
    await expect(page.locator('header h1')).toHaveText('سفارش‌ها');

    const row = page.locator('table tbody tr', { hasText: orderId });
    await expect(row).toBeVisible({ timeout: 15000 });
    await expect(row.locator('[data-slot="badge"]')).toHaveText('ارسال شده');
  });

  test('حذف سفارش از طریق API ادمین', async ({ page }) => {
    await loginAdmin(page);

    const orderId = await ensureOrderViaApi();

    const res = await fetch(`${BASE_URL}/api/admin/orders/${orderId}`, {
      method: 'DELETE',
    });

    expect(res.ok()).toBe(true);

    await page.getByRole('button', { name: 'سفارش‌ها', exact: true }).click();
    await expect(page.locator('header h1')).toHaveText('سفارش‌ها');

    await expect(page.locator('table tbody tr', { hasText: orderId })).toHaveCount(0);
  });
});
