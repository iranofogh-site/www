import { test, expect } from '@playwright/test';
import { BASE_URL } from './helpers';

const PERFORMANCE_THRESHOLD = 5000;

test.describe('Iran Ofogh — E2E', () => {
  test('homepage loads within threshold', async ({ page }) => {
    const startTime = Date.now();
    await page.goto(BASE_URL);
    const loadTime = Date.now() - startTime;
    expect(loadTime).toBeLessThan(PERFORMANCE_THRESHOLD);
    await expect(page).toHaveTitle(/.*/);
  });

  test('key header elements exist', async ({ page }) => {
    await page.goto(BASE_URL);
    const logo = page.locator('img').first();
    await expect(logo).toBeVisible();
    const nav = page.locator('nav').first();
    await expect(nav).toBeVisible();
    const footer = page.locator('footer').first();
    await expect(footer).toBeVisible();
  });

  test('search modal opens via global shortcut /', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.keyboard.press('/');
    const dialog = page.locator('[data-testid="dialog-open"], [role="dialog"]').first();
    await expect(dialog).toBeVisible();
  });

  test('search input is functional', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.keyboard.press('/');
    const input = page.locator('input[aria-label="جستجوی محصول"], input[placeholder*="جستجو"]').first();
    await expect(input).toBeVisible();
    await input.fill('پروژکتور');
    await expect(input).toHaveValue('پروژکتور');
  });

  test('mobile search button is visible on small screens', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto(BASE_URL);
    const searchBtn = page.locator('button[title="جستجو"], button[aria-label="جستجو"]').first();
    await expect(searchBtn).toBeVisible();
  });

  test('desktop search button is hidden on large screens', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(BASE_URL);
    const searchBtn = page.locator('button[title="جستجو"]').first();
    if (await searchBtn.count() > 0) {
      await expect(searchBtn).not.toBeVisible();
    }
  });

  test('footer is present', async ({ page }) => {
    await page.goto(BASE_URL);
    const footer = page.locator('footer');
    await expect(footer).toBeVisible();
  });
});
