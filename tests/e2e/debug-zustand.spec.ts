import { test, expect } from '@playwright/test';
import { BASE_URL } from './helpers';

test('Debug - test other zustand actions', async ({ page }) => {
  page.on('pageerror', (e) => console.log('PAGE_ERROR:', e.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') console.log('CONSOLE_ERR:', msg.text().slice(0, 200));
  });
  
  await page.goto(BASE_URL);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);

  // First, check what buttons are available in the header
  const headerButtons = await page.evaluate(() => {
    const header = document.querySelector('header');
    if (!header) return 'No header found';
    
    return Array.from(header.querySelectorAll('button, a[title]')).map(el => ({
      tag: el.tagName,
      title: (el as HTMLElement).title || (el as HTMLElement).getAttribute('aria-label') || '',
      onclick: typeof (el as HTMLButtonElement).onclick,
      class: (el as HTMLElement).className?.slice(0, 60),
      visible: (el as HTMLElement).offsetParent !== null,
    }));
  });
  console.log('Header interactive elements:', JSON.stringify(headerButtons, null, 2));

  // Try to open the cart drawer by clicking the cart button
  const cartBtn = page.locator('button[aria-label*="سبد خرید"]');
  const cartCount = await cartBtn.count();
  console.log('Cart buttons found:', cartCount);
  
  if (cartCount > 0) {
    await cartBtn.first().click();
    await page.waitForTimeout(2000);
    
    const cartOpen = await page.evaluate(() => {
      // Check for CartDrawer elements
      const drawerEl = document.querySelector('[data-slot="drawer"]') || 
                        document.querySelector('[role="dialog"]') ||
                        document.querySelector('.fixed.right-0.z-50');
      return !!drawerEl;
    });
    console.log('Cart drawer opened after click:', cartOpen);
  }

  // Now try the theme toggle button
  const themeBtn = page.locator('header button:not([title])').first();
  const themeBtnCount = await themeBtn.count();
  console.log('Theme toggle buttons found:', themeBtnCount);
});
