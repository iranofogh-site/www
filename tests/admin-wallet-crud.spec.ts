import { test, expect, type Page } from '@playwright/test'
import { loginAdmin, BASE_URL, TEST_ADMIN } from './helpers'

async function ensureWalletViaApi() {
  const createRes = await fetch(`${BASE_URL}/api/admin/wallet`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId: 'u_test_wallet', amount: 0 }),
  })
  expect(createRes.ok || createRes.status === 400).toBe(true)
}

test.describe('مدیریت کیف پول در پنل ادمین', () => {
  test.beforeEach(async ({ page }) => {
    await loginAdmin(page)
    await ensureWalletViaApi()
    await page.getByRole('button', { name: 'کیف پول', exact: true }).click()
    await expect(page.locator('header h1')).toHaveText('مدیریت کیف پول کاربران')
  })

  test('تعدیل موجودی کیف پول', async ({ page }) => {
    const userLabel = TEST_ADMIN.username

    await page.getByPlaceholder('جستجوی کاربر...').fill(userLabel)
    await page.waitForTimeout(500)

    const row = page.locator('table tbody tr').filter({ hasText: userLabel })
    await expect(row).toBeVisible({ timeout: 15000 })
    await row.getByTitle('تعدیل موجودی').click()

    await expect(page.getByText('تعدیل موجودی کیف پول')).toBeVisible({ timeout: 10000 })
    await expect(page.getByText('موجودی فعلی:')).toBeVisible()

    await page.getByLabel('مقدار (تومان)').fill('1000')
    await page.getByLabel('توضیح (اختیاری)').fill('شارژ تست')
    await page.getByRole('button', { name: 'تایید' }).click()

    await expect(page.getByText('کیف پول با ۱٬۰۰۰ تومان شارژ شد')).toBeVisible({ timeout: 10000 })
  })

  test('مشاهده تراکنش‌های کیف پول', async ({ page }) => {
    const userLabel = TEST_ADMIN.username

    await page.getByPlaceholder('جستجوی کاربر...').fill(userLabel)
    await page.waitForTimeout(500)

    const row = page.locator('table tbody tr').filter({ hasText: userLabel })
    await expect(row).toBeVisible({ timeout: 15000 })
    await row.getByTitle('تعدیل موجودی').click()

    await expect(page.getByText('تعدیل موجودی کیف پول')).toBeVisible({ timeout: 10000 })
    await page.getByRole('button', { name: 'لغو' }).click()

    await row.getByRole('button', { name: 'تراکنش' }).click()

    await expect(page.getByText('تراکنش‌های کیف پول')).toBeVisible({ timeout: 10000 })
    await expect(page.getByText('شارژ تست')).toBeVisible({ timeout: 10000 })
  })

  test('بروزرسانی لیست کیف پول‌ها', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'بروزرسانی' })).toBeVisible()
    await page.getByRole('button', { name: 'بروزرسانی' }).click()
    await expect(page.locator('header h1')).toHaveText('مدیریت کیف پول کاربران')
  })
})
