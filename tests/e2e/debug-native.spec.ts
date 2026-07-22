import { test, expect } from '@playwright/test';
import { BASE_URL } from './helpers';

test('Debug - direct evaluate approach', async ({ page }) => {
  await page.goto(BASE_URL);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1000);

  // Check if the modal is in the SSR HTML (hidden)
  const modalHtml = await page.evaluate(() => {
    const dialog = document.querySelector('[role="dialog"]');
    return dialog ? 'Found dialog' : 'No dialog in DOM';
  });
  console.log('Modal HTML check:', modalHtml);

  // Click the button using native click
  await page.evaluate(() => {
    const btn = document.querySelector('button[title="حساب کاربری"]') as HTMLButtonElement;
    if (btn) {
      btn.click(); // native click
      console.log('Native click dispatched');
    } else {
      console.log('Button not found');
    }
  });

  await page.waitForTimeout(2000);

  const isDialogOpen = await page.evaluate(() => {
    const dialog = document.querySelector('[role="dialog"]');
    return dialog ? dialog.getAttribute('data-state') || 'present but no state' : 'NO DIALOG';
  });
  console.log('Dialog state after native click:', isDialogOpen);

  await page.screenshot({ path: 'debug-native-click.png' });
});
