import { test, expect, type Page } from '@playwright/test';
import { BASE_URL, TEST_ADMIN } from './helpers';

async function loginAdmin(page: Page) {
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
    (sess) => {
      localStorage.setItem('iran-ofogh-session', JSON.stringify(sess));
    },
    { id: '1', username: TEST_ADMIN.username, role: 'admin', name: TEST_ADMIN.username },
  );
  await page.goto(`${BASE_URL}/admin`);
  await page.waitForLoadState('networkidle');
}

function uniquePageTitle() {
  return `صفحه تست ${Date.now()} ${Math.floor(Math.random() * 1000)}`;
}

function uniqueRedirectFrom() {
  return `/old-${Date.now()}-${Math.floor(Math.random() * 1000)}.htm`;
}

function uniqueRedirectTo() {
  return `/new-${Date.now()}-${Math.floor(Math.random() * 1000)}.htm`;
}

function uniqueSliderTitle() {
  return `اسلاید تست ${Date.now()} ${Math.floor(Math.random() * 1000)}`;
}

function uniqueMediaName() {
  return `فایل تست ${Date.now()} ${Math.floor(Math.random() * 1000)}.txt`;
}

function uniqueCommentText() {
  return `نظر تست ${Date.now()} ${Math.floor(Math.random() * 1000)}`;
}

function uniqueContactMessage() {
  return `پیام تست ${Date.now()} ${Math.floor(Math.random() * 1000)}`;
}

async function openAdminPages(page: Page) {
  await page.getByRole('button', { name: 'صفحات', exact: true }).click();
  await expect(page.locator('header h1')).toHaveText('صفحات');
}

async function openAdminRedirects(page: Page) {
  await page.getByRole('button', { name: 'ریدایرکت‌ها', exact: true }).click();
  await expect(page.locator('header h1')).toHaveText('ریدایرکت‌ها');
}

async function openAdminSliders(page: Page) {
  await page.getByRole('button', { name: 'اسلایدرها', exact: true }).click();
  await expect(page.locator('header h1')).toHaveText('اسلایدرها');
}

async function openAdminMedia(page: Page) {
  await page.getByRole('button', { name: 'رسانه‌ها', exact: true }).click();
  await expect(page.locator('header h1')).toHaveText('رسانه‌ها');
}

async function openAdminComments(page: Page) {
  await page.getByRole('button', { name: 'نظرات', exact: true }).click();
  await expect(page.locator('header h1')).toHaveText('نظرات');
}

async function openAdminContactMessages(page: Page) {
  await page.getByRole('button', { name: 'پیام‌های تماس', exact: true }).click();
  await expect(page.locator('header h1')).toHaveText('پیام‌های تماس');
}

async function ensureAdminReady(page: Page) {
  await page.goto(`${BASE_URL}/admin`);
  await page.waitForLoadState('networkidle');
  const loginForm = page.getByLabel('نام کاربری');
  if (await loginForm.count()) {
    await loginAdmin(page);
  }
}

test.describe('مدیریت صفحات در پنل ادمین', () => {
  test.beforeEach(async ({ page }) => {
    await ensureAdminReady(page);
    await openAdminPages(page);
  });

  test('ایجاد صفحه جدید', async ({ page }) => {
    const title = uniquePageTitle();

    await page.getByRole('button', { name: 'صفحه جدید' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible({ timeout: 10000 });
    await expect(dialog.getByRole('heading', { name: 'صفحه جدید' })).toBeVisible();

    await dialog.getByLabel('عنوان *').fill(title);
    await dialog.getByLabel('محتوای صفحه').fill(`محتوای ${title}`);
    await dialog.getByRole('button', { name: 'ایجاد صفحه' }).click();

    await expect(page.getByText('صفحه ایجاد شد')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('header h1')).toHaveText('صفحات');
    const row = page.locator('table tbody tr', { hasText: title });
    await expect(row).toBeVisible({ timeout: 15000 });
    await expect(row.getByRole('button', { name: 'ویرایش' })).toBeVisible();
    await expect(row.getByRole('button', { name: 'حذف' })).toBeVisible();
  });

  test('ویرایش صفحه', async ({ page }) => {
    const original = uniquePageTitle();
    const updated = `ویرایش شده ${Date.now()}`;

    await page.getByRole('button', { name: 'صفحه جدید' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible({ timeout: 10000 });
    await dialog.getByLabel('عنوان *').fill(original);
    await dialog.getByLabel('محتوای صفحه').fill(`محتوای ${original}`);
    await dialog.getByRole('button', { name: 'ایجاد صفحه' }).click();
    await expect(page.getByText('صفحه ایجاد شد')).toBeVisible({ timeout: 10000 });

    const row = page.locator('table tbody tr', { hasText: original });
    await expect(row).toBeVisible({ timeout: 15000 });
    await row.getByRole('button', { name: 'ویرایش' }).click();

    const editDialog = page.getByRole('dialog');
    await expect(editDialog).toBeVisible({ timeout: 10000 });
    await expect(editDialog.getByRole('heading', { name: 'ویرایش صفحه' })).toBeVisible();
    await editDialog.getByLabel('عنوان *').clear();
    await editDialog.getByLabel('عنوان *').fill(updated);
    await editDialog.getByRole('button', { name: 'ذخیره تغییرات' }).click();

    await expect(page.getByText('صفحه به‌روزرسانی شد')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('header h1')).toHaveText('صفحات');
    await expect(page.locator('table tbody tr', { hasText: updated })).toBeVisible({ timeout: 15000 });
  });

  test('حذف صفحه', async ({ page }) => {
    const title = uniquePageTitle();

    await page.getByRole('button', { name: 'صفحه جدید' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible({ timeout: 10000 });
    await dialog.getByLabel('عنوان *').fill(title);
    await dialog.getByLabel('محتوای صفحه').fill(`محتوای ${title}`);
    await dialog.getByRole('button', { name: 'ایجاد صفحه' }).click();
    await expect(page.getByText('صفحه ایجاد شد')).toBeVisible({ timeout: 10000 });

    const row = page.locator('table tbody tr', { hasText: title });
    await expect(row).toBeVisible({ timeout: 15000 });
    await row.getByRole('button', { name: 'حذف' }).click();

    const confirm = page.getByRole('alertdialog');
    await expect(confirm).toBeVisible({ timeout: 10000 });
    await expect(confirm.getByRole('heading', { name: 'حذف صفحه' })).toBeVisible();
    await confirm.getByRole('button', { name: 'حذف' }).click();

    await expect(page.getByText('صفحه حذف شد')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('header h1')).toHaveText('صفحات');
    await expect(page.locator('table tbody tr', { hasText: title })).toHaveCount(0);
  });
});

test.describe('مدیریت ریدایرکت‌ها در پنل ادمین', () => {
  test.beforeEach(async ({ page }) => {
    await ensureAdminReady(page);
    await openAdminRedirects(page);
  });

  test('ایجاد ریدایرکت', async ({ page }) => {
    const from = uniqueRedirectFrom();
    const to = uniqueRedirectTo();

    await page.getByRole('button', { name: 'افزودن ریدایرکت' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible({ timeout: 10000 });
    await expect(dialog.getByRole('heading', { name: 'افزودن ریدایرکت' })).toBeVisible();

    await dialog.getByLabel('مسیر فعلی *').fill(from);
    await dialog.getByLabel('مسیر هدف *').fill(to);
    await dialog.getByRole('button', { name: 'ایجاد' }).click();

    await expect(page.getByText('ریدایرکت ایجاد شد')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('header h1')).toHaveText('ریدایرکت‌ها');
    const row = page.locator('table tbody tr', { hasText: from });
    await expect(row).toBeVisible({ timeout: 15000 });
    await expect(row.getByRole('button', { name: 'ویرایش' })).toBeVisible();
    await expect(row.getByRole('button', { name: 'حذف' })).toBeVisible();
  });

  test('ویرایش ریدایرکت', async ({ page }) => {
    const from = uniqueRedirectFrom();
    const to = uniqueRedirectTo();
    const updatedTo = `/updated-${Date.now()}.htm`;

    await page.getByRole('button', { name: 'افزودن ریدایرکت' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible({ timeout: 10000 });
    await dialog.getByLabel('مسیر فعلی *').fill(from);
    await dialog.getByLabel('مسیر هدف *').fill(to);
    await dialog.getByRole('button', { name: 'ایجاد' }).click();
    await expect(page.getByText('ریدایرکت ایجاد شد')).toBeVisible({ timeout: 10000 });

    const row = page.locator('table tbody tr', { hasText: from });
    await expect(row).toBeVisible({ timeout: 15000 });
    await row.getByRole('button', { name: 'ویرایش' }).click();

    const editDialog = page.getByRole('dialog');
    await expect(editDialog).toBeVisible({ timeout: 10000 });
    await expect(editDialog.getByRole('heading', { name: 'ویرایش ریدایرکت' })).toBeVisible();
    await editDialog.getByLabel('مسیر هدف *').clear();
    await editDialog.getByLabel('مسیر هدف *').fill(updatedTo);
    await editDialog.getByRole('button', { name: 'ذخیره تغییرات' }).click();

    await expect(page.getByText('ریدایرکت به‌روزرسانی شد')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('header h1')).toHaveText('ریدایرکت‌ها');
    await expect(page.locator('table tbody tr', { hasText: updatedTo })).toBeVisible({ timeout: 15000 });
  });

  test('حذف ریدایرکت', async ({ page }) => {
    const from = uniqueRedirectFrom();
    const to = uniqueRedirectTo();

    await page.getByRole('button', { name: 'افزودن ریدایرکت' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible({ timeout: 10000 });
    await dialog.getByLabel('مسیر فعلی *').fill(from);
    await dialog.getByLabel('مسیر هدف *').fill(to);
    await dialog.getByRole('button', { name: 'ایجاد' }).click();
    await expect(page.getByText('ریدایرکت ایجاد شد')).toBeVisible({ timeout: 10000 });

    const row = page.locator('table tbody tr', { hasText: from });
    await expect(row).toBeVisible({ timeout: 15000 });
    await row.getByRole('button', { name: 'حذف' }).click();

    const confirm = page.getByRole('alertdialog');
    await expect(confirm).toBeVisible({ timeout: 10000 });
    await expect(confirm.getByRole('heading', { name: 'حذف ریدایرکت' })).toBeVisible();
    await confirm.getByRole('button', { name: 'حذف' }).click();

    await expect(page.getByText('حذف شد')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('header h1')).toHaveText('ریدایرکت‌ها');
    await expect(page.locator('table tbody tr', { hasText: from })).toHaveCount(0);
  });
});

test.describe('مدیریت اسلایدرها در پنل ادمین', () => {
  test.beforeEach(async ({ page }) => {
    await ensureAdminReady(page);
    await openAdminSliders(page);
  });

  test('ایجاد اسلایدر', async ({ page }) => {
    const title = uniqueSliderTitle();

    await page.getByRole('button', { name: 'افزودن اسلایدر' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible({ timeout: 10000 });
    await expect(dialog.getByRole('heading', { name: 'افزودن اسلایدر' })).toBeVisible();

    await dialog.getByLabel('عنوان *').fill(title);
    await dialog.getByLabel('لینک').fill(`/${title}`);
    await dialog.getByLabel('ترتیب نمایش').fill('5');
    await dialog.getByRole('button', { name: 'ایجاد' }).click();

    await expect(page.getByText('اسلاید ایجاد شد')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('header h1')).toHaveText('اسلایدرها');
    const row = page.locator('table tbody tr', { hasText: title });
    await expect(row).toBeVisible({ timeout: 15000 });
    await expect(row.getByRole('button', { name: 'ویرایش' })).toBeVisible();
    await expect(row.getByRole('button', { name: 'حذف' })).toBeVisible();
  });

  test('ویرایش اسلایدر', async ({ page }) => {
    const original = uniqueSliderTitle();
    const updated = `ویرایش شده ${Date.now()}`;

    await page.getByRole('button', { name: 'افزودن اسلایدر' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible({ timeout: 10000 });
    await dialog.getByLabel('عنوان *').fill(original);
    await dialog.getByLabel('لینک').fill(`/${original}`);
    await dialog.getByLabel('ترتیب نمایش').fill('3');
    await dialog.getByRole('button', { name: 'ایجاد' }).click();
    await expect(page.getByText('اسلاید ایجاد شد')).toBeVisible({ timeout: 10000 });

    const row = page.locator('table tbody tr', { hasText: original });
    await expect(row).toBeVisible({ timeout: 15000 });
    await row.getByRole('button', { name: 'ویرایش' }).click();

    const editDialog = page.getByRole('dialog');
    await expect(editDialog).toBeVisible({ timeout: 10000 });
    await expect(editDialog.getByRole('heading', { name: 'ویرایش اسلاید' })).toBeVisible();
    await editDialog.getByLabel('عنوان *').clear();
    await editDialog.getByLabel('عنوان *').fill(updated);
    await editDialog.getByRole('button', { name: 'ذخیره تغییرات' }).click();

    await expect(page.getByText('اسلاید ویرایش شد')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('header h1')).toHaveText('اسلایدرها');
    await expect(page.locator('table tbody tr', { hasText: updated })).toBeVisible({ timeout: 15000 });
  });

  test('حذف اسلایدر', async ({ page }) => {
    const title = uniqueSliderTitle();

    await page.getByRole('button', { name: 'افزودن اسلایدر' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible({ timeout: 10000 });
    await dialog.getByLabel('عنوان *').fill(title);
    await dialog.getByLabel('لینک').fill(`/${title}`);
    await dialog.getByLabel('ترتیب نمایش').fill('1');
    await dialog.getByRole('button', { name: 'ایجاد' }).click();
    await expect(page.getByText('اسلاید ایجاد شد')).toBeVisible({ timeout: 10000 });

    const row = page.locator('table tbody tr', { hasText: title });
    await expect(row).toBeVisible({ timeout: 15000 });
    await row.getByRole('button', { name: 'حذف' }).click();

    const confirm = page.getByRole('alertdialog');
    await expect(confirm).toBeVisible({ timeout: 10000 });
    await expect(confirm.getByRole('heading', { name: 'حذف اسلاید' })).toBeVisible();
    await confirm.getByRole('button', { name: 'حذف' }).click();

    await expect(page.getByText('اسلاید حذف شد')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('header h1')).toHaveText('اسلایدرها');
    await expect(page.locator('table tbody tr', { hasText: title })).toHaveCount(0);
  });
});

test.describe('مدیریت رسانه‌ها در پنل ادمین', () => {
  test.beforeEach(async ({ page }) => {
    await ensureAdminReady(page);
    await openAdminMedia(page);
  });

  test('آپلود فایل رسانه', async ({ page }) => {
    const name = uniqueMediaName();
    const fileInput = page.locator('input[type="file"]');
    await expect(fileInput).toBeVisible({ timeout: 10000 });

    await fileInput.setInputFiles({
      name,
      mimeType: 'text/plain',
      buffer: Buffer.from('test media content'),
    });

    await expect(page.getByText('آپلود شد')).toBeVisible({ timeout: 20000 });
    await expect(page.locator('header h1')).toHaveText('رسانه‌ها');
    const item = page.locator('[class*="group"]', { hasText: name }).first();
    await expect(item).toBeVisible({ timeout: 15000 });
  });

  test('ویرایش اطلاعات رسانه', async ({ page }) => {
    const name = uniqueMediaName();
    const fileInput = page.locator('input[type="file"]');
    await expect(fileInput).toBeVisible({ timeout: 10000 });
    await fileInput.setInputFiles({
      name,
      mimeType: 'text/plain',
      buffer: Buffer.from('test media content'),
    });
    await expect(page.getByText('آپلود شد')).toBeVisible({ timeout: 20000 });

    const item = page.locator('[class*="group"]', { hasText: name }).first();
    await expect(item).toBeVisible({ timeout: 15000 });
    await item.hover();
    await item.getByRole('button', { name: 'ویرایش' }).click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible({ timeout: 10000 });
    await expect(dialog.getByRole('heading', { name: 'ویرایش اطلاعات فایل' })).toBeVisible();
    await dialog.getByLabel('نام فایل').fill(`به‌روز شده ${Date.now()}`);
    await dialog.getByRole('button', { name: 'ذخیره' }).click();

    await expect(page.getByText('ویرایش شد')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('header h1')).toHaveText('رسانه‌ها');
  });

  test('حذف فایل رسانه', async ({ page }) => {
    const name = uniqueMediaName();
    const fileInput = page.locator('input[type="file"]');
    await expect(fileInput).toBeVisible({ timeout: 10000 });
    await fileInput.setInputFiles({
      name,
      mimeType: 'text/plain',
      buffer: Buffer.from('test media content'),
    });
    await expect(page.getByText('آپلود شد')).toBeVisible({ timeout: 20000 });

    const item = page.locator('[class*="group"]', { hasText: name }).first();
    await expect(item).toBeVisible({ timeout: 15000 });
    await item.hover();
    await item.getByRole('button', { name: 'حذف' }).click();

    const confirm = page.getByRole('alertdialog');
    await expect(confirm).toBeVisible({ timeout: 10000 });
    await expect(confirm.getByRole('heading', { name: 'حذف فایل' })).toBeVisible();
    await confirm.getByRole('button', { name: 'حذف' }).click();

    await expect(page.getByText('فایل حذف شد')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('header h1')).toHaveText('رسانه‌ها');
    await expect(page.locator('[class*="group"]', { hasText: name })).toHaveCount(0);
  });
});

test.describe('مدیریت نظرات در پنل ادمین', () => {
  test.beforeEach(async ({ page }) => {
    await ensureAdminReady(page);
    await openAdminComments(page);
  });

  test('تایید/در انتظار/اسپم/حذف نظر و ثبت پاسخ', async ({ page }) => {
    const firstComment = page.locator('.rounded-xl.border').first();
    await expect(firstComment).toBeVisible({ timeout: 10000 });

    await firstComment.getByRole('button', { name: 'تایید' }).click();
    await expect(page.getByText('وضعیت نظر به‌روز شد')).toBeVisible({ timeout: 10000 });

    await firstComment.getByRole('button', { name: 'در انتظار' }).click();
    await expect(page.getByText('وضعیت نظر به‌روز شد')).toBeVisible({ timeout: 10000 });

    await firstComment.getByRole('button', { name: 'اسپم' }).click();
    await expect(page.getByText('وضعیت نظر به‌روز شد')).toBeVisible({ timeout: 10000 });

    await firstComment.getByRole('button', { name: 'پاسخ' }).click();
    await expect(firstComment.getByPlaceholder('متن پاسخ را بنویسید...')).toBeVisible();

    await firstComment.getByPlaceholder('متن پاسخ را بنویسید...').fill('پاسخ تستی');
    await firstComment.getByRole('button', { name: 'ارسال پاسخ' }).click();
    await expect(page.getByText('پاسخ ثبت شد')).toBeVisible({ timeout: 10000 });

    await firstComment.getByRole('button', { name: 'حذف' }).click();
    await page.getByRole('button', { name: 'حذف', exact: true }).click();
    await expect(page.getByText('نظر حذف شد')).toBeVisible({ timeout: 10000 });
  });
});

test.describe('مدیریت پیام‌های تماس در پنل ادمین', () => {
  test.beforeEach(async ({ page }) => {
    await ensureAdminReady(page);
    await openAdminContactMessages(page);
  });

  test('خواندن/پاسخ/حذف پیام تماس', async ({ page }) => {
    const firstMessage = page.locator('.border-slate-200').first();
    await expect(firstMessage).toBeVisible({ timeout: 10000 });

    await firstMessage.click();
    await expect(firstMessage.getByLabel('پاسخ به')).toBeVisible({ timeout: 10000 });

    await firstMessage.getByLabel('پاسخ به').fill('پاسخ تستی');
    await firstMessage.getByRole('button', { name: 'ارسال پاسخ' }).click();
    await expect(page.getByText('پاسخ با موفقیت ثبت شد')).toBeVisible({ timeout: 10000 });

    await firstMessage.getByRole('button', { name: 'حذف', exact: true }).click();
    await expect(page.getByText('پیام حذف شد')).toBeVisible({ timeout: 10000 });
  });
});

test.describe('مدیریت محصولات در پنل ادمین', () => {
  test.beforeEach(async ({ page }) => {
    await ensureAdminReady(page);
    await page.getByRole('button', { name: 'محصولات', exact: true }).click();
    await expect(page.locator('header h1')).toHaveText('محصولات');
  });

  test('ایجاد محصول جدید و نمایش در لیست', async ({ page }) => {
    const name = uniqueName('محصول');

    await page.getByRole('button', { name: 'افزودن محصول جدید' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible({ timeout: 10000 });
    await expect(dialog.getByRole('heading', { name: 'افزودن محصول جدید' })).toBeVisible();

    await dialog.getByLabel('نام محصول *').fill(name);
    await dialog.getByLabel('نام انگلیسی').fill(name.toLowerCase().replace(/ /g, '-'));
    await dialog.getByLabel('برند *').fill('تست');
    await dialog.getByLabel('دسته‌بندی *').selectOption('projector');
    await dialog.getByLabel('قیمت (تومان) *').fill('100000');
    await dialog.getByRole('button', { name: 'ایجاد محصول' }).click();

    await expect(page.getByText('محصول ایجاد شد')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('header h1')).toHaveText('محصولات');
    const row = page.locator('table tbody tr', { hasText: name });
    await expect(row).toBeVisible({ timeout: 15000 });
  });
});

test.describe('مدیریت محصولات فصلی در پنل ادمین', () => {
  test.beforeEach(async ({ page }) => {
    await ensureAdminReady(page);
    await page.getByRole('button', { name: 'محصولات', exact: true }).click();
    await expect(page.locator('header h1')).toHaveText('محصولات');
  });

  test('افزودن و حذف محصول فصلی', async ({ page }) => {
    const card = page.locator('.rounded-xl.border', { hasText: 'محصولات فصلی' }).first();
    await expect(card).toBeVisible({ timeout: 15000 });

    const pid = `season-test-${Date.now()}`;
    await card.getByLabel('شناسه محصول').fill(pid);
    await card.getByLabel('سال').fill(String(new Date().getFullYear()));
    await card.getByRole('button', { name: 'افزودن' }).click();

    await expect(page.getByText('بهار')).toBeVisible();
    await expect(page.locator('.rounded-xl.border', { hasText: 'بهار' }).first().getByText(pid)).toBeVisible({ timeout: 15000 });

    await page.locator('.rounded-xl.border', { hasText: 'بهار' }).first().getByRole('button', { name: 'حذف محصول' }).click();
    await expect(page.locator('.rounded-xl.border', { hasText: 'بهار' }).first().getByText(pid)).toHaveCount(0, { timeout: 15000 });
  });
});

test.describe('مدیریت انبار در پنل ادمین', () => {
  test.beforeEach(async ({ page }) => {
    await ensureAdminReady(page);
    await page.getByRole('button', { name: 'انبار', exact: true }).click();
    await expect(page.locator('header h1')).toHaveText('انبار');
  });

  test('ثبت حرکت گردش کالا', async ({ page }) => {
    const productSelect = page.getByLabel('محصول');
    await expect(productSelect).toBeVisible({ timeout: 10000 });
    await productSelect.selectOption({ index: 1 });

    await page.getByLabel('نوع حرکت').selectOption('in');
    await page.getByLabel('تعداد').fill('5');
    await page.getByLabel('مرجع (اختیاری)').fill('TEST-REF');
    await page.getByLabel('توضیحات (اختیاری)').fill('تست');
    await page.getByRole('button', { name: 'ثبت حرکت' }).click();

    await expect(page.getByText('گردش کالا با موفقیت ثبت شد')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('table tbody tr').first().getByText('TEST-REF')).toBeVisible({ timeout: 15000 });
  });
});

test.describe('مدیریت خبرنامه در پنل ادمین', () => {
  test.beforeEach(async ({ page }) => {
    await ensureAdminReady(page);
    await page.getByRole('button', { name: 'بازاریابی', exact: true }).click();
    await expect(page.locator('header h1')).toHaveText('بازاریابی');
    await expect(page.getByText('مدیریت خبرنامه')).toBeVisible({ timeout: 10000 });
  });

  test('لغو اشتراک و حذف مشترک خبرنامه', async ({ page }) => {
    const firstRow = page.locator('table tbody tr').first();
    await expect(firstRow).toBeVisible({ timeout: 10000 });

    const badge = firstRow.locator('.badge, [data-state]').first();
    await expect(badge).toBeVisible();
    const initiallyActive = await badge.textContent();
    expect(initiallyActive).toBeTruthy();

    await firstRow.getByRole('button', { name: 'لغو اشتراک' }).click();
    await expect(page.getByText('کاربر لغو اشتراک شد')).toBeVisible({ timeout: 10000 });

    await firstRow.getByRole('button', { name: /حذف/ }).click();
    if (await page.getByRole('alertdialog').count()) {
      await page.getByRole('alertdialog').getByRole('button', { name: 'حذف' }).click();
    }
    await expect(page.getByText('حذف شد')).toBeVisible({ timeout: 10000 });
  });
});
