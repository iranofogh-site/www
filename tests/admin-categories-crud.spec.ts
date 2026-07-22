import { test, expect, type Page } from '@playwright/test';
import { loginAdmin, BASE_URL } from './helpers';

function uniqueCategoryName() {
  return `دسته تست ${Date.now()} ${Math.floor(Math.random() * 1000)}`;
}

function uniqueTagName() {
  return `برچسب تست ${Date.now()} ${Math.floor(Math.random() * 1000)}`;
}

async function ensureAdminReady(page: Page) {
  await page.goto(`${BASE_URL}/admin`);
  await page.waitForLoadState('networkidle');
  const loginForm = page.getByLabel('نام کاربری');
  if (await loginForm.count()) {
    await loginAdmin(page);
  }
}

async function openAdminCategories(page: Page) {
  await page.getByRole('button', { name: 'دسته‌بندی‌ها', exact: true }).click();
  await expect(page.locator('header h1')).toHaveText('دسته‌بندی‌ها');
  await expect(page.getByRole('button', { name: 'دسته‌بندی جدید', exact: true })).toBeVisible();
}

async function openAdminTags(page: Page) {
  await page.getByRole('button', { name: 'برچسب‌ها', exact: true }).click();
  await expect(page.locator('header h1')).toHaveText('برچسب‌ها');
  await expect(page.getByRole('button', { name: 'برچسب جدید', exact: true })).toBeVisible();
}

async function openCategoryCreateForm(page: Page) {
  await page.getByRole('button', { name: 'دسته‌بندی جدید', exact: true }).click();
  await expect(page.getByLabel('نام دسته‌بندی', { exact: true })).toBeVisible({ timeout: 10000 });
}

async function openTagCreateForm(page: Page) {
  await page.getByRole('button', { name: 'برچسب جدید', exact: true }).click();
  await expect(page.getByLabel('نام برچسب', { exact: true })).toBeVisible({ timeout: 10000 });
}

async function fillCategoryCreateForm(page: Page, name: string) {
  await page.getByLabel('نام دسته‌بندی', { exact: true }).fill(name);
  await page.getByLabel('توضیحات').fill('توضیحات دسته تست');
  await page.getByLabel('نوع').click();
  await page.getByText('محصولات', { exact: true }).click();
  await page.getByLabel('اسلاگ (Slug)', { exact: true }).fill(name.replace(/\s+/g, '-').toLowerCase());
}

async function fillTagCreateForm(page: Page, name: string) {
  await page.getByLabel('نام برچسب', { exact: true }).fill(name);
  await page.getByLabel('نوع').click();
  await page.getByText('محصولات', { exact: true }).click();
  await page.getByLabel('اسلاگ', { exact: true }).fill(name.replace(/\s+/g, '-').toLowerCase());
}

async function assertCategoryVisible(page: Page, name: string) {
  const row = page.locator('div.group', { hasText: name }).first();
  await expect(row).toBeVisible({ timeout: 15000 });
}

async function assertTagVisible(page: Page, name: string) {
  const chip = page.locator('div.group', { hasText: name }).first();
  await expect(chip).toBeVisible({ timeout: 15000 });
}

async function openCategoryEdit(page: Page, name: string) {
  const row = page.locator('div.group', { hasText: name }).first();
  await row.hover();
  await row.getByRole('button', { name: 'ویرایش' }).click();
  await expect(page.getByText('ویرایش دسته‌بندی', { exact: true })).toBeVisible({ timeout: 10000 });
}

async function openTagEdit(page: Page, name: string) {
  const chip = page.locator('div.group', { hasText: name }).first();
  await chip.hover();
  await chip.getByRole('button', { name: 'ویرایش' }).click();
  await expect(page.getByText('ویرایش برچسب', { exact: true })).toBeVisible({ timeout: 10000 });
}

async function submitCategoryForm(page: Page) {
  const button = page.getByRole('button', { name: 'ذخیره', exact: true });
  await expect(button).toBeVisible({ timeout: 10000 });
  await button.click();
}

async function submitTagForm(page: Page) {
  const button = page.getByRole('button', { name: 'ذخیره', exact: true });
  await expect(button).toBeVisible({ timeout: 10000 });
  await button.click();
}

async function deleteCategoryByName(page: Page, name: string) {
  const row = page.locator('div.group', { hasText: name }).first();
  await row.hover();
  await row.getByRole('button', { name: 'حذف' }).click();
}

async function deleteTagByName(page: Page, name: string) {
  const chip = page.locator('div.group', { hasText: name }).first();
  await chip.hover();
  await chip.getByRole('button', { name: 'حذف' }).click();
}

async function confirmCategoryDelete(page: Page) {
  const dialog = page.getByRole('alertdialog');
  await expect(dialog).toBeVisible({ timeout: 10000 });
  await dialog.getByRole('button', { name: 'حذف', exact: true }).click();
}

async function confirmTagDelete(page: Page) {
  const dialog = page.getByRole('alertdialog');
  await expect(dialog).toBeVisible({ timeout: 10000 });
  await dialog.getByRole('button', { name: 'حذف', exact: true }).click();
}

test.describe('مدیریت دسته‌بندی‌ها در پنل ادمین', () => {
  test.beforeEach(async ({ page }) => {
    await ensureAdminReady(page);
    await openAdminCategories(page);
  });

  test('ایجاد دسته‌بندی جدید', async ({ page }) => {
    const name = uniqueCategoryName();

    await openCategoryCreateForm(page);
    await fillCategoryCreateForm(page, name);
    await submitCategoryForm(page);

    await expect(page.getByText('دسته‌بندی ایجاد شد')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('header h1')).toHaveText('دسته‌بندی‌ها');
    await assertCategoryVisible(page, name);
  });

  test('ویرایش دسته‌بندی', async ({ page }) => {
    const original = uniqueCategoryName();
    const updated = `ویرایش شده ${Date.now()}`;

    await openCategoryCreateForm(page);
    await fillCategoryCreateForm(page, original);
    await submitCategoryForm(page);
    await expect(page.getByText('دسته‌بندی ایجاد شد')).toBeVisible({ timeout: 10000 });

    await assertCategoryVisible(page, original);
    await openCategoryEdit(page, original);

    await page.getByLabel('نام دسته‌بندی', { exact: true }).clear();
    await page.getByLabel('نام دسته‌بندی', { exact: true }).fill(updated);
    await page.getByLabel('اسلاگ (Slug)', { exact: true }).clear();
    await page.getByLabel('اسلاگ (Slug)', { exact: true }).fill(updated.replace(/\s+/g, '-').toLowerCase());
    await submitCategoryForm(page);

    await expect(page.getByText('دسته‌بندی ویرایش شد')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('header h1')).toHaveText('دسته‌بندی‌ها');
    await assertCategoryVisible(page, updated);
  });

  test('حذف دسته‌بندی', async ({ page }) => {
    const name = uniqueCategoryName();

    await openCategoryCreateForm(page);
    await fillCategoryCreateForm(page, name);
    await submitCategoryForm(page);
    await expect(page.getByText('دسته‌بندی ایجاد شد')).toBeVisible({ timeout: 10000 });

    await assertCategoryVisible(page, name);
    await deleteCategoryByName(page, name);
    await confirmCategoryDelete(page);

    await expect(page.getByText('دسته‌بندی حذف شد')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('header h1')).toHaveText('دسته‌بندی‌ها');
    await expect(page.locator('div.group', { hasText: name })).toHaveCount(0);
  });
});

test.describe('مدیریت برچسب‌ها در پنل ادمین', () => {
  test.beforeEach(async ({ page }) => {
    await ensureAdminReady(page);
    await openAdminCategories(page);
  });

  test('ایجاد برچسب جدید', async ({ page }) => {
    const name = uniqueTagName();

    await page.getByRole('button', { name: 'برچسب‌ها', exact: true }).click();
    await openTagCreateForm(page);
    await fillTagCreateForm(page, name);
    await submitTagForm(page);

    await expect(page.getByText('برچسب ایجاد شد')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('header h1')).toHaveText('برچسب‌ها');
    await assertTagVisible(page, name);
  });

  test('ویرایش برچسب', async ({ page }) => {
    const original = uniqueTagName();
    const updated = `ویرایش شده ${Date.now()}`;

    await page.getByRole('button', { name: 'برچسب‌ها', exact: true }).click();
    await openTagCreateForm(page);
    await fillTagCreateForm(page, original);
    await submitTagForm(page);
    await expect(page.getByText('برچسب ایجاد شد')).toBeVisible({ timeout: 10000 });

    await assertTagVisible(page, original);
    await openTagEdit(page, original);

    await page.getByLabel('نام برچسب', { exact: true }).clear();
    await page.getByLabel('نام برچسب', { exact: true }).fill(updated);
    await page.getByLabel('اسلاگ', { exact: true }).clear();
    await page.getByLabel('اسلاگ', { exact: true }).fill(updated.replace(/\s+/g, '-').toLowerCase());
    await submitTagForm(page);

    await expect(page.getByText('برچسب ویرایش شد')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('header h1')).toHaveText('برچسب‌ها');
    await assertTagVisible(page, updated);
  });

  test('حذف برچسب', async ({ page }) => {
    const name = uniqueTagName();

    await page.getByRole('button', { name: 'برچسب‌ها', exact: true }).click();
    await openTagCreateForm(page);
    await fillTagCreateForm(page, name);
    await submitTagForm(page);
    await expect(page.getByText('برچسب ایجاد شد')).toBeVisible({ timeout: 10000 });

    await assertTagVisible(page, name);
    await deleteTagByName(page, name);
    await confirmTagDelete(page);

    await expect(page.getByText('برچسب حذف شد')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('header h1')).toHaveText('برچسب‌ها');
    await expect(page.locator('div.group', { hasText: name })).toHaveCount(0);
  });
});
