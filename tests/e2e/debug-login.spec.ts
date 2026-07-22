import { test } from '@playwright/test';
import { BASE_URL } from './helpers';

test('Login button debug', async ({ page }) => {
  await page.goto(BASE_URL);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);

  // Debug: check all buttons with title="حساب کاربری"
  const accountButtons = page.locator('button[title="حساب کاربری"]');
  const count = await accountButtons.count();
  console.log(`Found ${count} button(s) with title="حساب کاربری"`);

  for (let i = 0; i < count; i++) {
    const btn = accountButtons.nth(i);
    const visible = await btn.isVisible();
    const classes = await btn.getAttribute('class');
    console.log(`  Button ${i}: visible=${visible}, classes=${classes?.substring(0, 120)}`);
  }

  // Check if there's a Link with title="حساب کاربری"
  const accountLinks = page.locator('a[title="حساب کاربری"]');
  const linkCount = await accountLinks.count();
  console.log(`Found ${linkCount} link(s) with title="حساب کاربری"`);

  // Check all buttons containing "ورود" text
  const loginTextBtns = page.locator('button:has-text("ورود")');
  const tCount = await loginTextBtns.count();
  console.log(`Found ${tCount} button(s) with text "ورود"`);
  for (let i = 0; i < tCount; i++) {
    const btn = loginTextBtns.nth(i);
    const visible = await btn.isVisible();
    const title = await btn.getAttribute('title');
    console.log(`  Button ${i}: visible=${visible}, title="${title}"`);
  }

  // Try clicking and checking for modal
  if (count > 0) {
    const firstBtn = accountButtons.first();
    if (await firstBtn.isVisible()) {
      await firstBtn.click();
      console.log('Clicked account button');
      await page.waitForTimeout(1000);
      const otpId = page.locator('#otp-id');
      const otpCount = await otpId.count();
      console.log(`Found ${otpCount} #otp-id elements after click`);
    }
  }

  await page.screenshot({ path: 'debug-login.png', fullPage: true });
  console.log('Screenshot saved to debug-login.png');
});
