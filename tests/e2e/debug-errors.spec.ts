import { test } from '@playwright/test';
import { BASE_URL } from './helpers';

test('Debug page errors', async ({ page }) => {
  // Listen for console messages
  const errors: string[] = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      errors.push(`[${msg.type()}] ${msg.text()}`);
    }
  });
  page.on('pageerror', err => {
    errors.push(`[PAGE ERROR] ${err.message}`);
  });

  await page.goto(BASE_URL, { waitUntil: 'load' });
  await page.waitForTimeout(3000);

  console.log('Page URL:', page.url());
  console.log('Errors:', JSON.stringify(errors, null, 2));

  // Check page content  
  const bodyText = await page.evaluate(() => document.body?.innerText?.substring(0, 500));
  console.log('Body text:', bodyText);

  // Check HTML structure
  const hasOtpModal = await page.evaluate(() => !!document.querySelector('#otp-id'));
  console.log('Has #otp-id in DOM:', hasOtpModal);

  await page.screenshot({ path: 'debug-page.png' });
});
