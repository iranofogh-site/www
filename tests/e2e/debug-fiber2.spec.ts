import { test, expect } from '@playwright/test';
import { BASE_URL } from './helpers';

test('Debug - find and call zustand setter via React fiber', async ({ page }) => {
  page.on('pageerror', (e) => console.log('PAGE_ERROR:', e.message));
  
  await page.goto(BASE_URL);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);

  // Try to find the zustand store and call setOtpLoginOpen(true) directly
  const result = await page.evaluate(() => {
    function findStoreInFiber(fiber: any, depth: number): boolean {
      if (!fiber || depth > 500) return false;
      
      // Check memoizedState
      let state = fiber.memoizedState;
      while (state) {
        // Zustand v4 stores state in queue.lastRenderedState
        if (state.queue?.lastRenderedState) {
          const s = state.queue.lastRenderedState;
          if (typeof s === 'object' && s !== null && 'otpLoginOpen' in s) {
            // Found the store! Call setOtpLoginOpen
            if (typeof s.setOtpLoginOpen === 'function') {
              s.setOtpLoginOpen(true);
              return true;
            }
          }
        }
        // Also try memoizedState directly
        if (state.memoizedState && typeof state.memoizedState === 'object') {
          const ms = state.memoizedState;
          if ('otpLoginOpen' in ms) {
            if (typeof ms.setOtpLoginOpen === 'function') {
              ms.setOtpLoginOpen(true);
              return true;
            }
          }
        }
        state = state.next;
      }
      
      return findStoreInFiber(fiber.child, depth + 1) || 
             findStoreInFiber(fiber.sibling, depth + 1);
    }

    try {
      // Find the __NEXTJS_PORTAL element
      const portalEl = document.getElementById('__NEXTJS_PORTAL');
      if (!portalEl) return 'No Next.js portal element';
      
      const containerKey = Object.keys(portalEl).find(k => k.startsWith('__reactContainer$'));
      if (!containerKey) return 'No React container key on portal';
      
      const container = (portalEl as any)[containerKey];
      const found = findStoreInFiber(container, 0);
      
      return found ? 'Store found and setOtpLoginOpen(true) called!' : 'Store not found in fiber tree';
    } catch (e) {
      return `Error: ${e instanceof Error ? e.message : String(e)}`;
    }
  });
  
  console.log('Fiber store result:', result);

  await page.waitForTimeout(2000);

  // Now check if the dialog appeared
  const dialogCheck = await page.evaluate(() => {
    return {
      overlay: !!document.querySelector('[data-slot="dialog-overlay"]'),
      content: !!document.querySelector('[data-slot="dialog-content"]'),
      otpId: !!document.querySelector('#otp-id'),
      bodyDivs: Array.from(document.querySelectorAll('body > div')).map(d => ({
        id: d.id,
        style: (d.getAttribute('style') || '').slice(0, 60),
        innerLength: d.innerHTML.length,
        class: (d.className || '').slice(0, 60),
        isRadix: !!d.querySelector('[data-radix-focus-guard]'),
      })),
    };
  });
  
  console.log('After direct state set:', JSON.stringify(dialogCheck, null, 2));
});
