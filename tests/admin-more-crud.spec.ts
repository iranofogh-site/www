import { test, expect, type Page } from '@playwright/test';
import { loginAdmin, BASE_URL } from './helpers';

function uniquePageTitle() {
  return `صفحه تست ${Date.now()} ${Math.floor(Math.random() * 1000)}`;
}
function uniqueRedirect() {
  return `/old-redirect-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}
function uniqueDiscountCode() {
  return `CODE-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}
function uniqueTaxName() {
  return `مالیات تست ${Date.now()} ${Math.floor(Math.random() * 1000)}`;
}
function uniqueShippingName() {
  return `روش ارسال تست ${Date.now()} ${Math.floor(Math.random() * 1000)}`;
}

async function openAdminPages(page: Page) {
  await page.getByRole('button', { name: 'صفحات' }).first().click();
  await expect(page.locator('header h1')).toHaveText('مدیریت صفحات');
}

async function openAdminSliders(page: Page) {
  await page.getByRole('button', { name: 'قالب و ظاهر' }).first().click();
  await page.waitForTimeout(300);
  await expect(page.getByText('مدیریت اسلایدرها')).toBeVisible({ timeout: 10000 });
}

async function openAdminRedirects(page: Page) {
  await page.getByRole('button', { name: 'تنظیمات' }).first().click();
  await page.waitForTimeout(300);
  await expect(page.getByText('مدیریت ریدایرکت‌ها')).toBeVisible({ timeout: 10000 });
}

async function openAdminTax(page: Page) {
  await page.getByRole('button', { name: 'مالیات' }).first().click();
  await expect(page.getByText('مدیریت مالیات‌ها')).toBeVisible({ timeout: 10000 });
}

async function openAdminShipping(page: Page) {
  await page.getByRole('button', { name: 'سفارش‌ها' }).first().click();
  await page.locator('header h1').waitFor({ state: 'visible' });
  await page.waitForTimeout(300);
  await expect(page.getByText('مدیریت هزینه‌های ارسال')).toBeVisible({ timeout: 10000 });
}

async function openAdminDiscounts(page: Page) {
  await page.getByRole('button', { name: 'بازاریابی' }).first().click();
  await expect(page.getByText('کدهای تخفیف')).toBeVisible({ timeout: 10000 });
}

async function openAdminMedia(page: Page) {
  await page.getByRole('button', { name: 'محتوا' }).first().click();
  await page.locator('header h1').waitFor({ state: 'visible' });
  await page.waitForTimeout(300);
  await expect(page.getByText('کتابخانه رسانه')).toBeVisible({ timeout: 10000 });
}

test.describe('مدیریت صفحات در پنل ادمین', () => {
  test.beforeEach(async ({ page }) => {
    await loginAdmin(page);
    await expect(page.locator('aside')).toBeVisible({ timeout: 15000 });
    await openAdminPages(page);
  });

  test('ایجاد صفحه جدید', async ({ page }) => {
    const title = uniquePageTitle();
    const slug = title.replace(/[^\u0600-\u06FF]+/g, '-').toLowerCase();

    await page.getByLabel('عنوان').fill(title);
    await page.getByLabel('اسلاگ (آدرس)').fill(slug);
    await page.getByLabel('محتوا (HTML)').fill('<p>محتوا</p>');
    await page.getByRole('button', { name: 'ذخیره' }).click();

    await expect(page.getByText('صفحه ذخیره شد')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(title)).toBeVisible({ timeout: 10000 });
  });

  test('ویرایش صفحه', async ({ page }) => {
    const original = uniquePageTitle();
    const updated = `ویرایش ${Date.now()}`;
    const originalSlug = original.replace(/[^\u0600-\u06FF]+/g, '-').toLowerCase();
    const updatedSlug = updated.replace(/[^\u0600-\u06FF]+/g, '-').toLowerCase();

    await page.getByLabel('عنوان').fill(original);
    await page.getByLabel('اسلاگ (آدرس)').fill(originalSlug);
    await page.getByLabel('محتوا (HTML)').fill('<p>محتوا</p>');
    await page.getByRole('button', { name: 'ذخیره' }).click();
    await expect(page.getByText('صفحه ذخیره شد')).toBeVisible({ timeout: 10000 });

    await page.locator('tr', { hasText: original }).getByLabel('ویرایش').click();
    await expect(page.getByText(`ویرایش: ${original}`)).toBeVisible({ timeout: 10000 });
    await page.getByLabel('عنوان').fill(updated);
    await page.getByLabel('اسلاگ (آدرس)').fill(updatedSlug);
    await page.getByRole('button', { name: 'ذخیره' }).click();

    await expect(page.getByText('صفحه ذخیره شد')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(updated)).toBeVisible({ timeout: 10000 });
  });

  test('حذف صفحه', async ({ page }) => {
    const title = uniquePageTitle();
    const slug = title.replace(/[^\u0600-\u06FF]+/g, '-').toLowerCase();

    await page.getByLabel('عنوان').fill(title);
    await page.getByLabel('اسلاگ (آدرس)').fill(slug);
    await page.getByLabel('محتوا (HTML)').fill('<p>محتوا</p>');
    await page.getByRole('button', { name: 'ذخیره' }).click();
    await expect(page.getByText('صفحه ذخیره شد')).toBeVisible({ timeout: 10000 });

    const row = page.locator('tr', { hasText: title });
    await row.getByLabel('حذف').click();
    await page.once('dialog', async (dialog) => {
      expect(dialog.message()).toContain(title);
      await dialog.accept();
    });

    await expect(page.getByText('صفحه حذف شد')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('tr', { hasText: title })).toHaveCount(0);
  });
});

test.describe('مدیریت اسلایدرها در پنل ادمین', () => {
  test.beforeEach(async ({ page }) => {
    await loginAdmin(page);
await expect(page.locator('aside')).toBeVisible({ timeout: 15000 });
    await openAdminSliders(page);
  });

  test('افزودن اسلاید جدید', async ({ page }) => {
    const title = `اسلاید تست ${Date.now()}`;

    await page.getByRole('button', { name: 'اسلاید جدید' }).click();
    await expect(page.getByText('اسلاید جدید')).toBeVisible({ timeout: 10000 });
    await page.getByLabel('عنوان').fill(title);
    await page.getByLabel('تصویر').fill('https://example.com/image.jpg');
    await page.getByRole('button', { name: 'ذخیره' }).click();

    await expect(page.getByText('اسلاید جدید اضافه شد')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(title)).toBeVisible({ timeout: 10000 });
  });

  test('ویرایش اسلاید', async ({ page }) => {
    const original = `اسلاید ویرایش ${Date.now()}`;
    const updated = `ویرایش شده ${Date.now()}`;

    await page.getByRole('button', { name: 'اسلاید جدید' }).click();
    await page.getByLabel('عنوان').fill(original);
    await page.getByLabel('تصویر').fill('https://example.com/image.jpg');
    await page.getByRole('button', { name: 'ذخیره' }).click();
    await expect(page.getByText('اسلاید جدید اضافه شد')).toBeVisible({ timeout: 10000 });

    await page.getByText(original).locator('..').getByRole('button', { name: 'ویرایش' }).click();
    await expect(page.getByText('ویرایش اسلاید')).toBeVisible({ timeout: 10000 });
    await page.getByLabel('عنوان').fill(updated);
    await page.getByRole('button', { name: 'ذخیره' }).click();

    await expect(page.getByText('اسلاید ویرایش شد')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(updated)).toBeVisible({ timeout: 10000 });
  });

  test('حذف اسلاید', async ({ page }) => {
    const title = `اسلاید حذف ${Date.now()}`;

    await page.getByRole('button', { name: 'اسلاید جدید' }).click();
    await page.getByLabel('عنوان *').fill(title);
    await page.getByLabel('تصویر *').fill('https://example.com/image.jpg');
    await page.getByRole('button', { name: 'ذخیره' }).click();
    await expect(page.getByText('اسلاید جدید اضافه شد')).toBeVisible({ timeout: 10000 });

    await page.getByText(title).locator('..').getByRole('button', { name: 'حذف' }).click();
    await page.once('dialog', async (dialog) => {
      await dialog.accept();
    });

    await expect(page.getByText('اسلاید حذف شد')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(title)).toHaveCount(0);
  });
});

test.describe('مدیریت ریدایرکت‌ها در پنل ادمین', () => {
  test.beforeEach(async ({ page }) => {
    await loginAdmin(page);
await expect(page.locator('aside')).toBeVisible({ timeout: 15000 });
    await openAdminRedirects(page);
  });

  test('افزودن ریدایرکت جدید', async ({ page }) => {
    const from = uniqueRedirect();
    const to = '/new-page';

    await page.getByRole('button', { name: 'افزودن ریدایرکت' }).click();
    await expect(page.getByLabel('مسیر مبدأ')).toBeVisible({ timeout: 10000 });
    await page.getByLabel('مسیر مبدأ').fill(from);
    await page.getByLabel('مسیر مقصد').fill(to);
    await page.getByRole('button', { name: 'ذخیره' }).click();

    await expect(page.getByText('ریدایرکت اضافه شد')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(from)).toBeVisible({ timeout: 10000 });
  });

  test('حذف ریدایرکت', async ({ page }) => {
    const from = uniqueRedirect();
    const to = '/new-page';

    await page.getByRole('button', { name: 'افزودن ریدایرکت' }).click();
    await page.getByLabel('مسیر مبدأ').fill(from);
    await page.getByLabel('مسیر مقصد').fill(to);
    await page.getByRole('button', { name: 'ذخیره' }).click();
    await expect(page.getByText('ریدایرکت اضافه شد')).toBeVisible({ timeout: 10000 });

    await page.locator('tr', { hasText: from }).getByRole('button', { name: 'حذف' }).click();
    await page.once('dialog', async (dialog) => {
      await dialog.accept();
    });

    await expect(page.getByText('حذف شد')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(from)).toHaveCount(0);
  });
});

test.describe('مدیریت مالیات‌ها در پنل ادمین', () => {
  test.beforeEach(async ({ page }) => {
    await loginAdmin(page);
await expect(page.locator('aside')).toBeVisible({ timeout: 15000 });
    await openAdminTax(page);
  });

  test('افزودن نرخ مالیات', async ({ page }) => {
    const name = uniqueTaxName();

    await page.getByRole('button', { name: 'افزودن نرخ مالیات' }).click();
    await expect(page.getByLabel('نام مالیات')).toBeVisible({ timeout: 10000 });
    await page.getByLabel('نام مالیات').fill(name);
    await page.getByLabel('نرخ (درصد)').fill('10');
    await page.getByRole('button', { name: 'ذخیره' }).click();

    await expect(page.getByText('مالیات اضافه شد')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(name)).toBeVisible({ timeout: 10000 });
  });

  test('ویرایش نرخ مالیات', async ({ page }) => {
    const original = uniqueTaxName();
    const updated = `ویرایش ${Date.now()}`;

    await page.getByRole('button', { name: 'افزودن نرخ مالیات' }).click();
    await page.getByLabel('نام مالیات').fill(original);
    await page.getByLabel('نرخ (درصد)').fill('9');
    await page.getByRole('button', { name: 'ذخیره' }).click();
    await expect(page.getByText('مالیات اضافه شد')).toBeVisible({ timeout: 10000 });

    await page.locator('tr', { hasText: original }).getByRole('button', { name: 'ویرایش' }).click();
    await expect(page.getByText('ویرایش نرخ مالیات')).toBeVisible({ timeout: 10000 });
    await page.getByLabel('نام مالیات').fill(updated);
    await page.getByRole('button', { name: 'بروزرسانی' }).click();

    await expect(page.getByText('مالیات ویرایش شد')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(updated)).toBeVisible({ timeout: 10000 });
  });

  test('حذف نرخ مالیات', async ({ page }) => {
    const name = uniqueTaxName();

    await page.getByRole('button', { name: 'افزودن نرخ مالیات' }).click();
    await page.getByLabel('نام مالیات').fill(name);
    await page.getByLabel('نرخ (درصد)').fill('9');
    await page.getByRole('button', { name: 'ذخیره' }).click();
    await expect(page.getByText('مالیات اضافه شد')).toBeVisible({ timeout: 10000 });

    await page.locator('tr', { hasText: name }).getByRole('button', { name: 'حذف' }).click();
    await page.once('dialog', async (dialog) => {
      await dialog.accept();
    });

    await expect(page.getByText('حذف شد')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(name)).toHaveCount(0);
  });
});

test.describe('مدیریت حمل و نقل در پنل ادمین', () => {
  test.beforeEach(async ({ page }) => {
    await loginAdmin(page);
await expect(page.locator('aside')).toBeVisible({ timeout: 15000 });
    await openAdminShipping(page);
  });

  test('افزودن روش ارسال', async ({ page }) => {
    const name = uniqueShippingName();

    await page.getByRole('button', { name: 'افزودن روش' }).click();
    await expect(page.getByText('روش ارسال اضافه شد')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(name)).toBeVisible({ timeout: 10000 });
  });

  test('ویرایش روش ارسال و حذف', async ({ page }) => {
    const name = uniqueShippingName();

    await page.getByRole('button', { name: 'افزودن روش' }).click();
    await expect(page.getByText('روش ارسال اضافه شد')).toBeVisible({ timeout: 10000 });

    const row = page.locator('tr', { hasText: name }).first();
    await row.getByPlaceholder('روش جدید').fill('پست پیشتاز');
    await row.getByPlaceholder('۰').fill('50000');
    await row.getByTitle('ذخیره').click();
    await expect(page.getByText('روش ارسال ذخیره شد')).toBeVisible({ timeout: 10000 });

    await row.getByRole('button', { name: 'حذف' }).click();
    await expect(page.getByText('روش ارسال حذف شد')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(name)).toHaveCount(0);
  });
});

test.describe('مدیریت تخفیف‌ها در پنل ادمین', () => {
  test.beforeEach(async ({ page }) => {
    await loginAdmin(page);
await expect(page.locator('aside')).toBeVisible({ timeout: 15000 });
    await openAdminDiscounts(page);
  });

  test('افزودن کد تخفیف', async ({ page }) => {
    const code = uniqueDiscountCode();

    await page.getByRole('button', { name: 'افزودن تخفیف' }).click();
    await page.getByLabel('کد تخفیف').fill(code);
    await page.getByLabel('مقدار').fill('15');
    await page.getByRole('button', { name: 'ذخیره' }).click();

    await expect(page.getByText('تخفیف با موفقیت اضافه شد')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(code)).toBeVisible({ timeout: 10000 });
  });

  test('حذف کد تخفیف', async ({ page }) => {
    const code = uniqueDiscountCode();

    await page.getByRole('button', { name: 'افزودن تخفیف' }).click();
    await page.getByLabel('کد تخفیف').fill(code);
    await page.getByLabel('مقدار').fill('15');
    await page.getByRole('button', { name: 'ذخیره' }).click();
    await expect(page.getByText('تخفیف با موفقیت اضافه شد')).toBeVisible({ timeout: 10000 });

    await page.locator('tr', { hasText: code }).getByRole('button', { name: 'حذف' }).click();
    await expect(page.getByText('تخفیف حذف شد')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(code)).toHaveCount(0);
  });
});

test.describe('کتابخانه رسانه در پنل ادمین', () => {
  test.beforeEach(async ({ page }) => {
    await loginAdmin(page);
await expect(page.locator('aside')).toBeVisible({ timeout: 15000 });
    await openAdminMedia(page);
  });

  test('ویرایش اطلاعات فایل رسانه', async ({ page }) => {
    await expect(page.getByText('آپلود')).toBeVisible({ timeout: 10000 });

    const firstItem = page.locator('.group').first();
    await firstItem.dblclick();
    await expect(page.getByText('ویرایش اطلاعات فایل')).toBeVisible({ timeout: 10000 });

    const newAlt = `توضیح تست ${Date.now()}`;
    await page.getByLabel('متن جایگزین (Alt Text)').fill(newAlt);
    await page.getByRole('button', { name: 'ذخیره' }).click();

    await expect(page.getByText('اطلاعات فایل به‌روزرسانی شد')).toBeVisible({ timeout: 10000 });
  });
});

