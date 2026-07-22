import { test, expect, type Page } from '@playwright/test'
import { loginAdmin, BASE_URL } from './helpers'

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

async function confirmDelete(page: Page) {
  const confirm = page.getByRole('alertdialog')
  await expect(confirm).toBeVisible({ timeout: 10000 })
  await confirm.getByRole('button', { name: 'حذف' }).click()
}

test.describe('مدیریت وبلاگ در پنل ادمین', () => {
  test.beforeEach(async ({ page }) => {
    await loginAdmin(page)
    await openAdminSection(page, 'وبلاگ', 'مدیریت وبلاگ')
  })

  test('ایجاد مقاله جدید', async ({ page }) => {
    const title = uniqueName('مقاله')

    await page.getByRole('button', { name: 'افزودن' }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible({ timeout: 10000 })
    await expect(dialog.getByRole('heading', { name: 'مقاله جدید' })).toBeVisible()

    await dialog.getByLabel('عنوان').fill(title)
    await dialog.getByLabel('شناسه (slug)').fill(title.toLowerCase().replace(/ /g, '-'))
    await dialog.getByLabel('خلاصه').fill('خلاصه تست')
    await dialog.getByLabel('متن کامل').fill('متن کامل تست')
    await dialog.getByLabel('نویسنده').fill('تست')
    await dialog.getByLabel('سمت نویسنده').fill('تست')
    await dialog.getByLabel('تگ‌ها (با کاما جدا کنید)').fill('تست')
    await dialog.getByLabel('آدرس تصاویر (با کاما جدا کنید)').fill('/images/blog/test.png')
    await dialog.getByRole('button', { name: 'ایجاد' }).click()

    await expect(page.getByText('مقاله ایجاد شد')).toBeVisible({ timeout: 10000 })
    await expect(page.locator('header h1')).toHaveText('مدیریت وبلاگ')
    await assertRowVisible(page, title)
    await expect(page.locator('table tbody tr').filter({ hasText: title }).getByLabel('ویرایش')).toBeVisible()
    await expect(page.locator('table tbody tr').filter({ hasText: title }).getByLabel('حذف')).toBeVisible()
  })

  test('ویرایش مقاله', async ({ page }) => {
    const original = uniqueName('مقاله')
    const updated = `ویرایش ${Date.now()}`

    await page.getByRole('button', { name: 'افزودن' }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible({ timeout: 10000 })
    await dialog.getByLabel('عنوان').fill(original)
    await dialog.getByLabel('شناسه (slug)').fill(original.toLowerCase().replace(/ /g, '-'))
    await dialog.getByLabel('خلاصه').fill('خلاصه تست')
    await dialog.getByLabel('متن کامل').fill('متن کامل تست')
    await dialog.getByLabel('نویسنده').fill('تست')
    await dialog.getByLabel('سمت نویسنده').fill('تست')
    await dialog.getByLabel('تگ‌ها (با کاما جدا کنید)').fill('تست')
    await dialog.getByLabel('آدرس تصاویر (با کاما جدا کنید)').fill('/images/blog/test.png')
    await dialog.getByRole('button', { name: 'ایجاد' }).click()
    await expect(page.getByText('مقاله ایجاد شد')).toBeVisible({ timeout: 10000 })

    await assertRowVisible(page, original)
    await clickRowAction(page, original, 'ویرایش')

    const editDialog = page.getByRole('dialog')
    await expect(editDialog).toBeVisible({ timeout: 10000 })
    await expect(editDialog.getByRole('heading', { name: 'ویرایش مقاله' })).toBeVisible()
    await editDialog.getByLabel('عنوان').fill(updated)
    await editDialog.getByRole('button', { name: 'به‌روزرسانی' }).click()

    await expect(page.getByText('مقاله به‌روزرسانی شد')).toBeVisible({ timeout: 10000 })
    await expect(page.locator('header h1')).toHaveText('مدیریت وبلاگ')
    await assertRowVisible(page, updated)
  })

  test('حذف مقاله', async ({ page }) => {
    const title = uniqueName('مقاله')

    await page.getByRole('button', { name: 'افزودن' }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible({ timeout: 10000 })
    await dialog.getByLabel('عنوان').fill(title)
    await dialog.getByLabel('شناسه (slug)').fill(title.toLowerCase().replace(/ /g, '-'))
    await dialog.getByLabel('خلاصه').fill('خلاصه تست')
    await dialog.getByLabel('متن کامل').fill('متن کامل تست')
    await dialog.getByLabel('نویسنده').fill('تست')
    await dialog.getByLabel('سمت نویسنده').fill('تست')
    await dialog.getByLabel('تگ‌ها (با کاما جدا کنید)').fill('تست')
    await dialog.getByLabel('آدرس تصاویر (با کاما جدا کنید)').fill('/images/blog/test.png')
    await dialog.getByRole('button', { name: 'ایجاد' }).click()
    await expect(page.getByText('مقاله ایجاد شد')).toBeVisible({ timeout: 10000 })

    await assertRowVisible(page, title)
    await clickRowAction(page, title, 'حذف')
    await confirmDelete(page)

    await expect(page.getByText('مقاله حذف شد')).toBeVisible({ timeout: 10000 })
    await expect(page.locator('header h1')).toHaveText('مدیریت وبلاگ')
    await expect(page.locator('table tbody tr').filter({ hasText: title })).toHaveCount(0)
  })
})
