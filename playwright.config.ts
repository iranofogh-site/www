import { defineConfig, devices } from '@playwright/test';

const useChannel = () => {
  const explicit = process.env.PLAYWRIGHT_CHROME_CHANNEL
  if (explicit === 'true') return 'chrome'
  if (explicit === 'false') return undefined
  const chrome = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  try {
    require('fs').accessSync(chrome)
    return 'chrome'
  } catch {
    return undefined
  }
}
const channel = useChannel()

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: process.env.BASE_URL || 'http://127.0.0.1:3001',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    channel,
    actionTimeout: 120000,
    navigationTimeout: 120000,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], channel },
    },
  ],
});
