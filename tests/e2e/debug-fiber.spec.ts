import { test, expect } from '@playwright/test';
import { BASE_URL } from './helpers';

test('Debug - access zustand via webpack', async ({ page }) => {
  page.on('pageerror', (e) => console.log('PAGE_ERROR:', e.message));
  
  await page.goto(BASE_URL);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);

  // Try to access the zustand store through the React fiber tree
  const setStoreResult = await page.evaluate(() => {
    try {
      // Find any React fiber root
      const rootEl = document.getElementById('__next');
      if (!rootEl) return 'No __next element';
      
      // Look for React internal keys
      const reactKey = Object.keys(rootEl).find(k => k.startsWith('__reactFiber$'));
      if (!reactKey) return 'No React fiber key';
      
      // Navigate the fiber tree to find the zustand store
      function findZustandStore(fiber: any, depth: number): any {
        if (!fiber || depth > 200) return null;
        
        // Check memoizedState for zustand
        let state = fiber.memoizedState;
        while (state) {
          // Zustand stores the state in queue.lastRenderedState
          if (state.queue) {
            const rendered = state.queue.lastRenderedState;
            if (rendered && typeof rendered === 'object' && 'otpLoginOpen' in rendered) {
              return { otpLoginOpen: rendered.otpLoginOpen, hasSetter: typeof rendered.setOtpLoginOpen === 'function' };
            }
            // Check for zustand's internal structure
            if (state.queue.dispatch && state.memoizedState) {
              const ms = state.memoizedState;
              if (ms && typeof ms === 'object' && 'otpLoginOpen' in ms) {
                return { otpLoginOpen: ms.otpLoginOpen };
              }
            }
          }
          state = state.next;
        }
        
        // Recurse into children and siblings
        let result = findZustandStore(fiber.child, depth + 1);
        if (result) return result;
        result = findZustandStore(fiber.sibling, depth + 1);
        if (result) return result;
        
        return null;
      }
      
      const fiber = (rootEl as any)[reactKey];
      const store = findZustandStore(fiber, 0);
      return store ? JSON.stringify(store) : 'Store not found in fiber tree';
    } catch (e) {
      return `Error: ${e instanceof Error ? e.message : String(e)}`;
    }
  });
  
  console.log('SetStoreResult:', setStoreResult);
  
  // Alternative: try to find the root using the container key
  const altResult = await page.evaluate(() => {
    try {
      const html = document.documentElement;
      const containerKey = Object.keys(html).find(k => k.startsWith('__reactContainer$'));
      if (!containerKey) return 'No container key';
      
      const container = (html as any)[containerKey];
      // Navigate to find store
      function findInContainer(fiber: any, depth: number): any {
        if (!fiber || depth > 300) return null;
        
        if (fiber.memoizedState) {
          let q = fiber.memoizedState;
          while (q) {
            if (q.queue && q.queue.lastRenderedState) {
              const s = q.queue.lastRenderedState;
              if (s && typeof s === 'object' && 'otpLoginOpen' in s) {
                return { source: 'container', otpLoginOpen: s.otpLoginOpen };
              }
            }
            q = q.next;
          }
        }
        
        if (fiber.stateNode && fiber.stateNode?.hooks) {
          for (const hook of fiber.stateNode.hooks) {
            if (hook.queue?.lastRenderedState && typeof hook.queue.lastRenderedState === 'object' && 'otpLoginOpen' in hook.queue.lastRenderedState) {
              return { source: 'stateNode', otpLoginOpen: hook.queue.lastRenderedState.otpLoginOpen };
            }
          }
        }
        
        let result = findInContainer(fiber.child, depth + 1);
        if (result) return result;
        result = findInContainer(fiber.sibling, depth + 1);
        if (result) return result;
        
        return null;
      }
      
      const store = findInContainer(container, 0);
      return store ? JSON.stringify(store) : 'Store not found via container';
    } catch (e) {
      return `Error: ${e instanceof Error ? e.message : String(e)}`;
    }
  });
  
  console.log('AltResult:', altResult);
});
