import { test, expect } from '@playwright/test';
import { BASE_URL } from './helpers';

test('Debug - direct evaluate store', async ({ page }) => {
  // Listen for page errors
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(`PAGE ERROR: ${err.message}\n${err.stack?.slice(0, 300)}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`CONSOLE ERROR: ${msg.text()}`);
  });

  await page.goto(BASE_URL);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);

  console.log('Page errors collected:', errors.length);

  // Try to find the zustand store in the React component tree
  // We'll try to access it through __REACT_DEVTOOLS_GLOBAL_HOOK__ or the fiber tree
  const appRoot = await page.evaluate(() => {
    // Find the root fiber
    const rootEl = document.getElementById('__next');
    if (!rootEl) return 'No __next element';
    
    // Access React internals
    const reactRootKey = Object.keys(rootEl).find(k => k.startsWith('__reactFiber$') || k.startsWith('__reactContainer$'));
    if (!reactRootKey) return 'No React fiber key found on __next';
    
    return `Found React key: ${reactRootKey}`;
  });
  console.log('React root:', appRoot);

  // Try to access zustand store from webpack module cache
  const storeAccess = await page.evaluate(() => {
    try {
      // Try accessing webpack __webpack_modules__
      if (typeof __webpack_modules__ !== 'undefined') {
        return 'webpack modules available';
      }
      // Check for the hot module
      if (typeof __webpack_hash__ !== 'undefined') {
        return `webpack hash: ${__webpack_hash__}`;
      }
      return 'No webpack globals';
    } catch (e) {
      return `Error: ${e instanceof Error ? e.message : String(e)}`;
    }
  });
  console.log('Store access:', storeAccess);

  // Let's try finding all click handlers on the button
  const btnInfo = await page.evaluate(() => {
    const btn = document.querySelector('button[title="حساب کاربری"]');
    if (!btn) return 'Button not found';
    
    const info: Record<string, string> = {
      tagName: (btn as HTMLElement).tagName,
      id: (btn as HTMLElement).id,
      className: (btn as HTMLElement).className,
      visible: (btn as HTMLElement).offsetParent !== null,
      rect: JSON.stringify((btn as HTMLElement).getBoundingClientRect()),
      onclick: typeof (btn as HTMLButtonElement).onclick,
      eventListeners: '', // Can't access event listeners directly
    };

    // Check all attributes
    const attrs: Record<string, string> = {};
    for (const attr of (btn as HTMLElement).attributes) {
      attrs[attr.name] = attr.value;
    }
    info.attributes = JSON.stringify(attrs);

    return JSON.stringify(info, null, 2);
  });
  console.log('Button info:', btnInfo);
});
