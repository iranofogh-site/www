import { test, expect } from '@playwright/test';
import { BASE_URL } from './helpers';

test('Debug - check if OTP modal is mounted', async ({ page }) => {
  page.on('pageerror', (e) => console.log('PAGE_ERROR:', e.message));
  
  await page.goto(BASE_URL);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);

  // Check all root elements and their React fiber keys
  const info = await page.evaluate(() => {
    const results: Record<string, any> = {};
    
    // 1. Check body structure
    results.bodyChildren = Array.from(document.body.children).map(el => ({
      tag: el.tagName,
      id: el.id,
      class: el.className?.slice(0, 80),
      childCount: el.children.length,
    }));
    
    // 2. Look for Radix-related elements
    results.dialogOverlay = !!document.querySelector('[data-slot="dialog-overlay"]');
    results.dialogContent = !!document.querySelector('[data-slot="dialog-content"]');
    results.dialogPortal = !!document.querySelector('[data-slot="dialog-portal"]');
    results.dialogRoot = !!document.querySelector('[data-slot="dialog"]');
    
    // 3. Look for the otp-login-modal specifically by checking React component names
    // We can't do this from DOM alone, but let's check for #otp-id input
    results.otpIdInput = !!document.querySelector('#otp-id');
    
    // 4. Check for framer-motion AnimatePresence
    results.framerMotionEls = document.querySelectorAll('[data-framer]').length;
    
    // 5. Check for the dialog trigger in the layout
    results.allDialogTriggers = document.querySelectorAll('[data-slot="dialog-trigger"]').length;
    results.allDialogs = document.querySelectorAll('[data-slot="dialog"]').length;
    
    // 6. Check for the button
    const btn = document.querySelector('button[title="حساب کاربری"]');
    results.btnExists = !!btn;
    
    return results;
  });
  
  console.log('DOM info:', JSON.stringify(info, null, 2));

  // Now try clicking the button and check if #otp-id appears
  await page.click('button[title="حساب کاربری"]');
  await page.waitForTimeout(2000);

  const afterClick = await page.evaluate(() => {
    return {
      otpIdInput: !!document.querySelector('#otp-id'),
      dialogOverlay: !!document.querySelector('[data-slot="dialog-overlay"]'),
      dialogContent: !!document.querySelector('[data-slot="dialog-content"]'),
      dialogPortal: !!document.querySelector('[data-slot="dialog-portal"]'),
      // Check body children for any new elements
      bodyDivs: Array.from(document.querySelectorAll('body > div')).map(d => ({
        id: d.id,
        class: d.className?.slice(0, 100) || '',
        style: d.getAttribute('style') || '',
        childCount: d.children.length,
        innerHTML: d.innerHTML?.length > 50 ? d.innerHTML.slice(0, 100) + '...' : d.innerHTML?.slice(0, 200),
      })),
    };
  });

  console.log('After click:', JSON.stringify(afterClick, null, 2));
});
