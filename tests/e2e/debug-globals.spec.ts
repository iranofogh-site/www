import { test, expect } from '@playwright/test';
import { BASE_URL } from './helpers';

test('Debug - direct zustand manipulation test', async ({ page }) => {
  page.on('pageerror', (e) => console.log('PAGE_ERROR:', e.message));
  
  await page.goto(BASE_URL);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);

  // Let's try to access zustand store through the module system
  // In Next.js with Turbopack, modules are accessible through the __turbopack_module context
  
  // First, let's try to find the framework modules in the window scope
  const windowKeys = await page.evaluate(() => {
    const keys = Object.getOwnPropertyNames(window).filter(k => 
      k.startsWith('__') || k.startsWith('$')
    );
    return keys;
  });
  console.log('Special window keys:', JSON.stringify(windowKeys));

  // Try to find the store by looking for specific module exports
  // in the __turbopack_module__ global
  const turbopack = await page.evaluate(() => {
    const results: Record<string, any> = {};
    
    // Check for various module systems
    if (typeof (window as any).__turbopack__ !== 'undefined') {
      results.turbopack = 'available';
    }
    if (typeof (window as any).__NEXT_REGISTER_PAGE !== 'undefined') {
      results.nextRegister = typeof (window as any).__NEXT_REGISTER_PAGE;
    }
    if (typeof (window as any).__NEXT_LOADED_PAGES__ !== 'undefined') {
      results.loadedPages = Object.keys((window as any).__NEXT_LOADED_PAGES__ || {});
    }
    
    return results;
  });
  console.log('Framework globals:', JSON.stringify(turbopack, null, 2));
  
  // Try to call the zustand setter via React's internal mechanism
  // We can access the internal state by finding the React root and traversing
  const info = await page.evaluate(() => {
    const results: Record<string, string> = {};
    
    // Find React root
    const rootEl = document.getElementById('__next') || 
                  document.querySelector('[id^="__"]');
    if (rootEl) {
      results.rootElId = rootEl.id;
      results.rootElTag = rootEl.tagName;
    } else {
      results.rootEl = 'not found';
    }
    
    // Look for any HTML element that has __reactFiber or __reactContainer
    function findReactRoot(): string | null {
      const walker = document.createTreeWalker(document, NodeFilter.SHOW_ELEMENT);
      let node: Element | null;
      while ((node = walker.nextNode() as Element | null)) {
        const keys = Object.keys(node).filter(k => 
          k.startsWith('__reactFiber$') || k.startsWith('__reactContainer$')
        );
        if (keys.length > 0) return `${node.tagName}#${node.id}.${node.className?.slice(0,40)}: ${keys[0].split('$')[0]}`;
      }
      return null;
    }
    
    results.reactRoot = findReactRoot() || 'not found';
    
    // Try specific approach: find the root element's react fiber
    const body = document.body;
    const bodyKeys = Object.keys(body).filter(k => k.startsWith('__reactFiber$') || k.startsWith('__reactContainer$'));
    results.bodyKeys = JSON.stringify(bodyKeys);
    
    // Also check __next
    const nextEl = document.getElementById('__next');
    if (nextEl) {
      const nextKeys = Object.keys(nextEl).filter(k => k.startsWith('__reactFiber$') || k.startsWith('__reactContainer$'));
      results.nextKeys = JSON.stringify(nextKeys);
    }
    
    // Check the root div (first child of body that's a div)
    const firstDiv = document.querySelector('body > div');
    if (firstDiv) {
      const firstDivKeys = Object.keys(firstDiv).filter(k => k.startsWith('__reactFiber$') || k.startsWith('__reactContainer$'));
      results.firstDivKeys = JSON.stringify(firstDivKeys);
    }
    
    return results;
  });
  
  console.log('React root info:', JSON.stringify(info, null, 2));
});
