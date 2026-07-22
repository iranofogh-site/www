import { test, expect } from '@playwright/test';
import { BASE_URL } from './helpers';

test('Debug click login button', async ({ page }) => {
  await page.goto(BASE_URL);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1000);

  // Click the login button
  const loginBtn = page.locator('button[title="حساب کاربری"]');
  await expect(loginBtn).toBeVisible({ timeout: 3000 });
  await loginBtn.click();
  console.log('Clicked login button');

  // Wait a bit and check modal
  await page.waitForTimeout(2000);

  // Check what's in the DOM after click
  const dialogContent = await page.evaluate(() => {
    return document.querySelector('[role="dialog"]')?.innerHTML?.substring(0, 300) || 'NO DIALOG';
  });
  console.log('Dialog:', dialogContent);

  const otpInput = await page.evaluate(() => {
    return document.querySelector('#otp-id')?.outerHTML || 'NO #otp-id';
  });
  console.log('otp-id:', otpInput);

  // Take screenshot
  await page.screenshot({ path: 'debug-after-click.png' });
});
