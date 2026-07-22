import { test } from '@playwright/test';
import { BASE_URL } from './helpers';

test('Debug with error tracking', async ({ page }) => {
  // Track ALL errors
  const errors: string[] = [];
  page.on('pageerror', err => errors.push(`PAGE_ERROR: ${err.message}\n${err.stack?.substring(0, 200)}`));
  page.on('console', msg => { if (msg.type() === 'error' || msg.type() === 'warning') errors.push(`CONSOLE_${msg.type()}: ${msg.text()}`); });

  await page.goto(BASE_URL);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1500);

  // Check initial state
  const initialDialog = await page.evaluate(() => document.querySelector('[role="dialog"]') !== null);
  console.log('Initial dialog present:', initialDialog);

  // Click button and check for errors
  const btn = page.locator('button[title="حساب کاربری"]');
  await btn.click();
  console.log('Button clicked');

  await page.waitForTimeout(2000);

  console.log('Errors after click:', JSON.stringify(errors, null, 2));
  const afterClickDialog = await page.evaluate(() => document.querySelector('[role="dialog"]') !== null);
  console.log('Dialog after click:', afterClickDialog);

  // Try directly evaluating the store
  const storeResult = await page.evaluate(() => {
    try {
      // @ts-ignore - access global
      const store = (window as any).__ZUSTAND_STORE__;
      return store ? 'Store found' : 'No store on window';
    } catch (e: any) {
      return `Error: ${e.message}`;
    }
  });
  console.log('Zustand store:', storeResult);

  // Check what HTML class names exist on the button
  const btnDetails = await page.evaluate(() => {
    const btn = document.querySelector('button[title="حساب کاربری"]');
    if (!btn) return 'Button not found';
    return JSON.stringify({
      className: btn.className?.substring(0, 100),
      tagName: btn.tagName,
      id: btn.id,
      onclick: typeof (btn as any).onclick,
    });
  });
  console.log('Button details:', btnDetails);
});
