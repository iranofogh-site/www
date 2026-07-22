import { test, expect } from '@playwright/test';
import { BASE_URL } from './helpers';

test('Debug - OTP modal vs Cart drawer comparison', async ({ page }) => {
  page.on('pageerror', (e) => console.log('PAGE_ERROR:', e.message));
  
  await page.goto(BASE_URL);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);

  // Check initial state
  const initial = await page.evaluate(() => {
    const html = document.documentElement.innerHTML;
    return {
      hasOtpText: html.includes('کد تایید از طریق پیام‌رسان بله'),
      hasEnterText: html.includes('ورود / ثبت‌نام'),
      hasCartText: html.includes('سبد خرید شما'),
      bodyHtmlLength: document.body.innerHTML.length,
    };
  });
  console.log('Initial state:', JSON.stringify(initial, null, 2));

  // Check for any React errors in the page
  const reactErr = await page.evaluate(() => {
    const body = document.body;
    // Look for Next.js error overlay
    const overlays = document.querySelectorAll('[id^="next-error"]');
    return overlays.length > 0 ? 'Next.js error overlay found' : 'No error overlay';
  });
  console.log('React error check:', reactErr);

  // Now click the login button
  const btn = page.locator('button[title="حساب کاربری"]');
  await expect(btn).toBeVisible({ timeout: 5000 });
  
  // Click and wait
  await btn.click();
  await page.waitForTimeout(3000);

  // After click: check if OTP modal appears
  const afterClick = await page.evaluate(() => {
    const html = document.documentElement.innerHTML;
    // Check for new elements added to body
    const bodyChildren = document.body.children.length;
    const addedElements: string[] = [];
    
    // Check for Radix dialog overlay (always present when dialog is open)
    const overlay = document.querySelector('[data-slot="dialog-overlay"]');
    const dialogContent = document.querySelector('[data-slot="dialog-content"]');
    
    // Check for any portal container (Radix portals go to body)
    const allDivs = Array.from(document.querySelectorAll('body > div'));
    const newDivs = allDivs.filter(d => {
      const style = d.getAttribute('style') || '';
      return style.includes('position') || style.includes('top') || style.includes('z-index');
    });
    
    return {
      dialogOverlay: !!overlay,
      dialogContent: !!dialogContent,
      bodyChildrenBefore: 0, // placeholder
      bodyChildrenNow: bodyChildren,
      newDivsCount: newDivs.length,
      newDivsHTML: newDivs.map(d => ({
        style: d.getAttribute('style') || '',
        innerHTML: d.innerHTML?.length > 100 ? d.innerHTML.slice(0, 100) + '...' : d.innerHTML?.slice(0, 200),
        id: d.id,
      })),
      hasOtpTextInHtml: html.includes('کد تایید از طریق پیام‌رسان بله'),
      hasOtpHtml: html.includes('otp-id'),
    };
  });
  console.log('After click state:', JSON.stringify(afterClick, null, 2));

  // Now click cart to verify zustand works
  await page.locator('button[aria-label*="سبد خرید"]').first().click();
  await page.waitForTimeout(2000);

  const afterCart = await page.evaluate(() => {
    return {
      sheetOpen: !!document.querySelector('[data-slot="drawer"]'),
      sheetContent: !!document.querySelector('[data-slot="sheet-content"]'),
      dialogContent: !!document.querySelector('[data-slot="dialog-content"]'),
     };
  });
  console.log('After cart click:', JSON.stringify(afterCart, null, 2));
});
