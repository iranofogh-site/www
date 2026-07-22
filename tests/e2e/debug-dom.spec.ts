import { test, expect } from '@playwright/test';
import { BASE_URL } from './helpers';

test('Debug - check React rendering', async ({ page }) => {
  await page.goto(BASE_URL);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1500);

  // Check for React root
  const hasReactRoot = await page.evaluate(() => {
    return !!(document.getElementById('__next') || document.querySelector('[data-reactroot]'));
  });
  console.log('Has React root:', hasReactRoot);

  // Check if page has any React error
  const hasNextErrorOverlay = await page.evaluate(() => {
    return document.querySelector('nextjs-portal') !== null || 
           document.querySelector('body > next-route-announcer') !== null;
  });
  console.log('Has Next.js portal:', hasNextErrorOverlay);

  // Click the button
  const btn = page.locator('button[title="حساب کاربری"]');
  await btn.click();
  console.log('Clicked');

  await page.waitForTimeout(1000);

  // Check body overflow (Radix dialog adds overflow:hidden when open)
  const bodyOverflow = await page.evaluate(() => document.body.style.overflow);
  console.log('Body overflow after click:', bodyOverflow);

  // Check for aria-hidden on main content (Radux dialog pattern)
  const ariaHidden = await page.evaluate(() => {
    const el = document.querySelector('[aria-hidden="true"]');
    return el ? el.tagName : 'none';
  });
  console.log('Aria-hidden element:', ariaHidden);

  // Check what's in document.body last few children (where portals render)
  const lastChildren = await page.evaluate(() => {
    const children = document.body.children;
    const result = [];
    for (let i = children.length - 1; i >= Math.max(0, children.length - 5); i--) {
      const child = children[i];
      result.push({
        tag: child.tagName,
        id: child.id,
        class: child.className?.substring(0, 80),
        visible: (child as HTMLElement).offsetParent !== null,
      });
    }
    return result;
  });
  console.log('Last body children:', JSON.stringify(lastChildren, null, 2));

  await page.screenshot({ path: 'debug-after-click2.png' });
  console.log('Screenshot taken');
});
