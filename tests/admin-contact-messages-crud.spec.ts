import { test, expect, type Page } from '@playwright/test';
import { loginAdmin, BASE_URL } from './helpers';

async function ensureAdminReady(page: Page) {
  await page.goto(`${BASE_URL}/admin`);
  await page.waitForLoadState('networkidle');
  const loginForm = page.getByLabel('نام کاربری');
  if (await loginForm.count()) {
    await loginAdmin(page);
  }
}

async function openAdminContactMessages(page: Page) {
  await ensureAdminReady(page);
  await page.getByRole('button', { name: 'پیام‌ها', exact: true }).click();
  await expect(page.locator('header h1')).toHaveText('پیام‌های تماس');
}

async function openContactMessageCreateDialog(page: Page) {
  await page.getByRole('button', { name: 'ارسال پیام', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible({ timeout: 10000 });
  await expect(dialog.getByRole('heading', { name: 'پیام جدید' })).toBeVisible();
}

async function fillContactMessageForm(page: Page, title: string) {
  await page.getByLabel('نام').fill(title);
  await page.getByLabel('ایمیل').fill('contact@example.com');
  await page.getByLabel('موضوع').fill('موضوع تست');
  await page.getByLabel('پیام').fill('متن پیام تست');
}

async function assertContactMessageVisible(page: Page, title: string) {
  const row = page.locator('table tbody tr', { hasText: title });
  await expect(row).toBeVisible({ timeout: 15000 });
}

async function openContactMessageEditDialog(page: Page, title: string) {
  const row = page.locator('table tbody tr', { hasText: title });
  await expect(row).toBeVisible({ timeout: 15000 });
  await row.getByLabel('ویرایش').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible({ timeout: 10000 });
  await expect(dialog.getByRole('heading', { name: 'ویرایش پیام' })).toBeVisible();
}

async function confirmContactMessageDelete(page: Page) {
  const confirm = page.getByRole('alertdialog');
  await expect(confirm).toBeVisible({ timeout: 10000 });
  await confirm.getByRole('button', { name: 'حذف' }).click();
}

test.describe('مدیریت پیام‌های تماس در پنل ادمین', () => {
  test.beforeEach(async ({ page }) => {
    await openAdminContactMessages(page);
  });

  test('ایجاد پیام جدید', async ({ page }) => {
    const name = `مشتری تست ${Date.now()}`;

    await openContactMessageCreateDialog(page);
    await fillContactMessageForm(page, name);
    await page.getByRole('button', { name: 'ذخیره' }).click();

    await expect(page.getByText('پیام ثبت شد')).toBeVisible({ timeout: 10000 });
    await expectContactMessageVisible(page, name);
  });

  test('ویرایش پیام', async ({ page }) => {
    const original = `مشتری تست ${Date.now()}`;
    const updated = `ویرایش شده ${Date.now()}`;

    await openContactMessageCreateDialog(page);
    await fillContactMessageForm(page, original);
    await page.getByRole('button', { name: 'ذخیره' }).click();
    await expect(page.getByText('پیام ثبت شد')).toBeVisible({ timeout: 10000 });

    await assertContactMessageVisible(page, original);
    await openContactMessageEditDialog(page, original);

    await page.getByLabel('نام').clear();
    await page.getByLabel('نام').fill(updated);
    await page.getByRole('button', { name: 'به‌روزرسانی' }).click();

    await expect(page.getByText('پیام به‌روزرسانی شد')).toBeVisible({ timeout: 10000 });
    await assertContactMessageVisible(page, updated);
  });

  test('حذف پیام', async ({ page }) => {
    const name = `مشتری تست ${Date.now()}`;

    await openContactMessageCreateDialog(page);
    await fillContactMessageForm(page, name);
    await page.getByRole('button', { name: 'ذخیره' }).click();
    await expect(page.getByText('پیام ثبت شد')).toBeVisible({ timeout: 10000 });

    await assertContactMessageVisible(page, name);
    const row = page.locator('table tbody tr', { hasText: name });
    await row.getByLabel('حذف').click();
    await confirmContactMessageDelete(page);

    await expect(page.getByText('پیام حذف شد')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('header h1')).toHaveText('پیام‌های تماس');
    await expect(page.locator('table tbody tr', { hasText: name })).toHaveCount(0);
  });
});
