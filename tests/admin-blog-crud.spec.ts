import { test, expect, type Page } from '@playwright/test';
import { loginAdmin } from './helpers';

function uniqueBlogTitle() {
  return `مقاله تست ${Date.now()} ${Math.floor(Math.random() * 1000)}`;
}

async function openAdminBlog(page: Page) {
  await page.getByRole('button', { name: 'وبلاگ', exact: true }).click();
  await expect(page.locator('header h1')).toHaveText('وبلاگ');
}

async function openBlogCreateForm(page: Page) {
  await openAdminBlog(page);
  await expect(page.getByRole('button', { name: 'افزودن' })).toBeVisible({ timeout: 10000 });
  await page.getByRole('button', { name: 'افزودن' }).click();

  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible({ timeout: 10000 });
  await expect(dialog.getByRole('heading', { name: 'مقاله جدید' })).toBeVisible();
}

async function fillBlogForm(page: Page, title: string) {
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible({ timeout: 10000 });

  const titleInput = dialog.locator('.space-y-2:has-text("عنوان") input, .space-y-2:has-text("عنوان") textarea, .space-y-2:has-text("عنوان") select').first();
  await titleInput.fill(title);
  await dialog.locator('.space-y-2:has-text("شناسه (slug)") input, .space-y-2:has-text("شناسه (slug)") textarea, .space-y-2:has-text("شناسه (slug)") select').first().fill(title.toLowerCase().replace(/\s+/g, '-'));
  await dialog.locator('.space-y-2:has-text("خلاصه") textarea, .space-y-2:has-text("خلاصه") input, .space-y-2:has-text("خلاصه") select').first().fill('خلاصه مقاله تست');
  await dialog.locator('.space-y-2:has-text("متن کامل") textarea, .space-y-2:has-text("متن کامل") input, .space-y-2:has-text("متن کامل") select').first().fill('محتوای مقاله تست');
  await dialog.locator('.space-y-2:has-text("نویسنده") input, .space-y-2:has-text("نویسنده") textarea, .space-y-2:has-text("نویسنده") select').first().fill('ادمین تست');
  await dialog.locator('.space-y-2:has-text("سمت نویسنده") input, .space-y-2:has-text("سمت نویسنده") textarea, .space-y-2:has-text("سمت نویسنده") select').first().fill('تست');
  await dialog.locator('.space-y-2:has-text("دسته‌بندی") select').first().selectOption('عمومی');
  await dialog.locator('.space-y-2:has-text("زمان مطالعه (دقیقه)") input, .space-y-2:has-text("زمان مطالعه (دقیقه)") textarea, .space-y-2:has-text("زمان مطالعه (دقیقه)") select').first().fill('5');
  await dialog.locator('.space-y-2:has-text("آیکون") select').first().selectOption('FileText');
  await dialog.locator('.space-y-2:has-text("رنگ") select').first().selectOption('from-primary to-violet-600');
  await dialog.locator('.space-y-2:has-text("تگ‌ها (با کاما جدا کنید)") input, .space-y-2:has-text("تگ‌ها (با کاما جدا کنید)") textarea, .space-y-2:has-text("تگ‌ها (با کاما جدا کنید)") select').first().fill('تست,بلاگ');
  await dialog.locator('.space-y-2:has-text("آدرس تصاویر (با کاما جدا کنید)") input, .space-y-2:has-text("آدرس تصاویر (با کاما جدا کنید)") textarea, .space-y-2:has-text("آدرس تصاویر (با کاما جدا کنید)") select').first().fill('/images/blog/test.png');
}

async function openBlogEditDialog(page: Page) {
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible({ timeout: 10000 });
  await expect(dialog.getByRole('heading', { name: 'ویرایش مقاله' })).toBeVisible();
}

async function confirmBlogDelete(page: Page) {
  const row = page.locator('table tbody tr').first();
  const deleteButton = row.locator('button').nth(2);
  await expect(deleteButton).toBeVisible({ timeout: 10000 });
  await deleteButton.click();

  const confirm = page.getByRole('alertdialog');
  await expect(confirm).toBeVisible({ timeout: 10000 });
  await expect(confirm.getByRole('heading', { name: 'حذف مقاله' })).toBeVisible();
  await confirm.getByRole('button', { name: 'حذف' }).click();
}

test.describe('مدیریت وبلاگ در پنل ادمین', () => {
  test.beforeEach(async ({ page }) => {
    await loginAdmin(page);
  });

  test('ایجاد مقاله جدید', async ({ page }) => {
    const title = uniqueBlogTitle();

    await openBlogCreateForm(page);
    await fillBlogForm(page, title);
    await page.getByRole('button', { name: 'ایجاد' }).click();

    await expect(page.getByText('مقاله ایجاد شد')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('header h1')).toHaveText('وبلاگ');
  });

  test('ویرایش مقاله', async ({ page }) => {
    const updated = `ویرایش شده ${Date.now()}`;

    await openBlogCreateForm(page);
    await fillBlogForm(page, uniqueBlogTitle());
    await page.getByRole('button', { name: 'ایجاد' }).click();
    await expect(page.getByText('مقاله ایجاد شد')).toBeVisible({ timeout: 10000 });

    const row = page.locator('table tbody tr').first();
    const editButton = row.locator('button').nth(1);
    await expect(editButton).toBeVisible({ timeout: 10000 });
    await editButton.click();

    const editDialog = page.getByRole('dialog');
    await expect(editDialog).toBeVisible({ timeout: 10000 });
    await editDialog.locator('.space-y-2:has-text("عنوان") input, .space-y-2:has-text("عنوان") textarea, .space-y-2:has-text("عنوان") select').first().fill(updated);
    await editDialog.locator('.space-y-2:has-text("شناسه (slug)") input, .space-y-2:has-text("شناسه (slug)") textarea, .space-y-2:has-text("شناسه (slug)") select').first().fill(updated.toLowerCase().replace(/\s+/g, '-'));
    await page.getByRole('button', { name: 'به‌روزرسانی' }).click();

    await expect(page.getByText('مقاله به‌روزرسانی شد')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('header h1')).toHaveText('وبلاگ');
  });

  test('حذف مقاله', async ({ page }) => {
    await openBlogCreateForm(page);
    await fillBlogForm(page, uniqueBlogTitle());
    await page.getByRole('button', { name: 'ایجاد' }).click();
    await expect(page.getByText('مقاله ایجاد شد')).toBeVisible({ timeout: 10000 });

    const row = page.locator('table tbody tr').first();
    const deleteButton = row.locator('button').nth(2);
    await expect(deleteButton).toBeVisible({ timeout: 10000 });
    await deleteButton.click();

    const confirm = page.getByRole('alertdialog');
    await expect(confirm).toBeVisible({ timeout: 10000 });
    await confirm.getByRole('button', { name: 'حذف' }).click();

    await expect(page.getByText('مقاله حذف شد')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('header h1')).toHaveText('وبلاگ');
    await expect(page.locator('table tbody tr')).toHaveCount(0);
  });
});
