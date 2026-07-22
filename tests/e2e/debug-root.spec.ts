import { test, expect } from '@playwright/test';
import { BASE_URL } from './helpers';

test('Debug - find root and check DOM', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(`PAGE ERROR: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`CONSOLE ERROR: ${msg.text()}`);
  });

  await page.goto(BASE_URL);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);

  // Find what root elements exist
  const rootInfo = await page.evaluate(() => {
    const rootEls: string[] = [];
    document.querySelectorAll('*').forEach(el => {
      const id = el.id || '';
      if (id) rootEls.push(`#${id}: ${el.tagName}`);
    });
    return rootEls;
  });
  console.log('Elements with IDs:', JSON.stringify(rootInfo));

  // Check for any dialog/portal elements
  const portalCheck = await page.evaluate(() => {
    const results: Record<string, number> = {};
    
    // Radix portals
    results['[data-radix-focus-guard]'] = document.querySelectorAll('[data-radix-focus-guard]').length;
    results['[data-radix-portal]'] = document.querySelectorAll('[data-radix-portal]').length;
    results['[data-state="open"]'] = document.querySelectorAll('[data-state="open"]').length;
    results['[role="dialog"]'] = document.querySelectorAll('[role="dialog"]').length;
    
    // Check body children for portaled content
    results['body > div'] = document.querySelectorAll('body > div').length;
    results['body > div:last-child inner'] = document.querySelector('body > div:last-child')?.innerHTML?.length || 0;
    
    // Look for z-50 elements (dialog overlay uses z-50)
    results['.fixed.inset-0.z-50'] = document.querySelectorAll('.fixed.inset-0').length;
    
    return JSON.stringify(results, null, 2);
  });
  console.log('Portal check:', portalCheck);

  // Try to access zustand store through React fiber
  const storeCheck = await page.evaluate(() => {
    try {
      // Find the root element
      const allDivs = document.querySelectorAll('div');
      for (const div of allDivs) {
        const keys = Object.keys(div).filter(k => k.startsWith('__reactFiber$'));
        if (keys.length > 0) {
          // Try to traverse the fiber tree to find the store
          let fiber = (div as any)[keys[0]];
          let depth = 0;
          while (fiber && depth < 50) {
            // Check memoized state for zustand store
            if (fiber.memoizedState) {
              let queue = fiber.memoizedState;
              while (queue) {
                if (queue.queue && queue.queue?.lastRenderedState) {
                  const state = queue.queue.lastRenderedState;
                  if (state && typeof state === 'object' && 'otpLoginOpen' in state) {
                    return `Found otpLoginOpen state: ${JSON.stringify({otpLoginOpen: state.otpLoginOpen, setOtpLoginOpen: typeof state.setOtpLoginOpen})}`;
                  }
                }
                queue = queue.next;
              }
            }
            fiber = fiber.child || fiber.sibling;
            if (!fiber && fiber?.return) fiber = fiber.return.sibling;
            depth++;
          }
          return `Searched ${depth} fibers, found ${keys.length} react keys on first div`;
        }
      }
      return 'No React fiber found on any div';
    } catch (e) {
      return `Error: ${e instanceof Error ? e.message : String(e)}`;
    }
  });
  console.log('Store check:', storeCheck);
});
