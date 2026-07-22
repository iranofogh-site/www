import { test, expect, type Page } from '@playwright/test'
import { loginAdmin } from './helpers'

function uniqueName(prefix = 'test') {
  return `${prefix} ${Date.now()} ${Math.floor(Math.random() * 1000)}`
}

async function openAdminSection(page: Page, buttonName: string, headingName: string) {
  await page.getByRole('button', { name: buttonName, exact: true }).click()
  await expect(page.locator('header h1')).toHaveText(headingName)
}

async function assertRowVisible(page: Page, name: string) {
  const row = page.locator('table tbody tr').filter({ hasText: name })
  await expect(row).toBeVisible({ timeout: 15000 })
}

async function clickRowAction(page: Page, name: string, label: string) {
  const row = page.locator('table tbody tr').filter({ hasText: name })
  await expect(row).toBeVisible({ timeout: 15000 })
  await row.getByLabel(label).click()
}

function slugify(name: string) {
  return name
    .toLowerCase()
    .replace(/[^\u0600-\u06FFa-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

test.describe('مدیریت صفحات در پنل ادمین', () => {
  test.beforeEach(async ({ page }) => {
    await loginAdmin(page)
    await openAdminSection(page, 'محتوای سایت', 'مدیریت محتوا')
  })

  test('ایجاد صفحه جدید', async ({ page }) => {
    const title = uniqueName('صفحه')

    await page.getByRole('button', { name: 'صفحه جدید' }).click()
    await page.getByLabel('عنوان').fill(title)
    await page.getByLabel('اسلاگ (آدرس)').fill(slugify(title))
    await page.getByLabel('محتوا (HTML)').fill('<p>متن تست</p>')
    await page.getByLabel('عنوان سئو (اختیاری)').fill('سئو تست')
    await page.getByLabel('توضیحات سئو (اختیاری)').fill('توضیحات تست')
    await page.getByRole('button', { name: 'ذخیره' }).click()

    await expect(page.getByText('صفحه ذخیره شد')).toBeVisible({ timeout: 10000 })
    await assertRowVisible(page, title)
    await expect(page.locator('table tbody tr').filter({ hasText: title }).getByLabel('ویرایش')).toBeVisible()
    await expect(page.locator('table tbody tr').filter({ hasText: title }).getByLabel('حذف')).toBeVisible()
  })

  test('ویرایش صفحه موجود', async ({ page }) => {
    const original = uniqueName('صفحه')
    const updated = `ویرایش ${Date.now()}`

    await page.getByRole('button', { name: 'صفحه جدید' }).click()
    await page.getByLabel('عنوان').fill(original)
    await page.getByLabel('اسلاگ (آدرس)').fill(slugify(original))
    await page.getByLabel('محتوا (HTML)').fill('<p>متن تست</p>')
    await page.getByLabel('عنوان سئو (اختیاری)').fill('سئو تست')
    await page.getByLabel('توضیحات سئو (اختیاری)').fill('توضیحات تست')
    await page.getByRole('button', { name: 'ذخیره' }).click()
    await expect(page.getByText('صفحه ذخیره شد')).toBeVisible({ timeout: 10000 })

    await assertRowVisible(page, original)
    await clickRowAction(page, original, 'ویرایش')

    await page.getByLabel('عنوان').fill(updated)
    await page.getByRole('button', { name: 'ذخیره' }).click()

    await expect(page.getByText('صفحه ذخیره شد')).toBeVisible({ timeout: 10000 })
    await assertRowVisible(page, updated)
  })

  test('حذف صفحه موجود', async ({ page }) => {
    const title = uniqueName('صفحه')

    await page.getByRole('button', { name: 'صفحه جدید' }).click()
    await page.getByLabel('عنوان').fill(title)
    await page.getByLabel('اسلاگ (آدرس)').fill(slugify(title))
    await page.getByLabel('محتوا (HTML)').fill('<p>متن تست</p>')
    await page.getByLabel('عنوان سئو (اختیاری)').fill('سئو تست')
    await page.getByLabel('توضیحات سئو (اختیاری)').fill('توضیحات تست')
    await page.getByRole('button', { name: 'ذخیره' }).click()
    await expect(page.getByText('صفحه ذخیره شد')).toBeVisible({ timeout: 10000 })

    await assertRowVisible(page, title)
    await clickRowAction(page, title, 'حذف')

    const confirm = page.getByRole('alertdialog')
    await expect(confirm).toBeVisible({ timeout: 10000 })
    await confirm.getByRole('button', { name: 'حذف' }).click()

    await expect(page.getByText('صفحه حذف شد')).toBeVisible({ timeout: 10000 })
    await expect(page.locator('table tbody tr').filter({ hasText: title })).toHaveCount(0)
  })

  test('پیش‌نمایش صفحه از طریق UI ادمین', async ({ page }) => {
    const title = uniqueName('صفحه')
    const slug = slugify(title)

    await page.getByRole('button', { name: 'صفحه جدید' }).click()
    await page.getByLabel('عنوان').fill(title)
    await page.getByLabel('اسلاگ (آدرس)').fill(slug)
    await page.getByLabel('محتوا (HTML)').fill('<p>متن تست</p>')
    await page.getByLabel('عنوان سئو (اختیاری)').fill('سئو تست')
    await page.getByLabel('توضیحات سئو (اختیاری)').fill('توضیحات تست')
    await page.getByRole('button', { name: 'ذخیره' }).click()
    await expect(page.getByText('صفحه ذخیره شد')).toBeVisible({ timeout: 10000 })

    await assertRowVisible(page, title)
    await clickRowAction(page, title, 'پیش‌نمایش')

    await expect(page.getByText(`پیش‌نمایش: ${slug}`)).toBeVisible({ timeout: 10000 })
    await expect(page.locator('iframe').first()).toBeVisible()
  })
})
