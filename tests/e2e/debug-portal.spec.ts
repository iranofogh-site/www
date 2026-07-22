import { test, expect } from '@playwright/test';
import { BASE_URL } from './helpers';

test('Debug - find nextjs-portal elements', async ({ page }) => {
  await page.goto(BASE_URL);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);

  const result = await page.evaluate(() => {
    function findStoreWithSetter(fiber: any, depth: number): boolean {
      if (!fiber || depth > 500) return false;
      
      let state = fiber.memoizedState;
      while (state) {
        if (state.queue?.lastRenderedState) {
          const s = state.queue.lastRenderedState;
          if (typeof s === 'object' && s !== null && 'setOtpLoginOpen' in s) {
            s.setOtpLoginOpen(true);
            return true;
          }
        }
        // For newer zustand: state stored in state.memoizedState directly
        if (state.memoizedState && typeof state.memoizedState === 'object') {
          const ms = state.memoizedState;
          if ('setOtpLoginOpen' in ms) {
            ms.setOtpLoginOpen(true);
            return true;
          }
        }
        state = state.next;
      }
      
      return findStoreWithSetter(fiber.child, depth + 1) || 
             findStoreWithSetter(fiber.sibling, depth + 1);
    }

    try {
      // Find nextjs-portal elements
      const portals = document.querySelectorAll('nextjs-portal');
      const results: any[] = [];
      
      for (const portal of portals) {
        const keys = Object.keys(portal).filter(k => k.startsWith('__reactContainer$') || k.startsWith('__reactFiber$'));
        results.push({
          tag: portal.tagName,
          keysCount: keys.length,
          keys: keys.slice(0, 2),
        });
        
        for (const key of keys) {
          const found = findStoreWithSetter((portal as any)[key], 0);
          if (found) return { found: true, portal: portal.tagName, key: key.split('$')[0] };
        }
      }
      
      return { found: false, portalCount: portals.length, results };
    } catch (e) {
      return { error: e instanceof Error ? e.message : String(e) };
    }
  });
  
  console.log('Result:', JSON.stringify(result, null, 2));

  // Check dialog
  await page.waitForTimeout(1000);
  const check = await page.evaluate(() => ({
    dialog: !!document.querySelector('[data-slot="dialog-content"]'),
    overlay: !!document.querySelector('[data-slot="dialog-overlay"]'),
  }));
  console.log('Dialog open?', check);
});
