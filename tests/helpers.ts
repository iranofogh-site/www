import { test as base, expect, type Page } from '@playwright/test';

export const BASE_URL = process.env.BASE_URL || process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

export const TEST_USER = {
  email: process.env.TEST_USER_EMAIL || 'test@example.com',
  password: process.env.TEST_USER_PASSWORD || 'Test@123456',
};

export const TEST_ADMIN = {
  username: process.env.TEST_ADMIN_USERNAME || 'admin',
  password: process.env.TEST_ADMIN_PASSWORD || 'Admin@123456',
};

/** Log in as admin via the admin login API (stores the httpOnly admin-token cookie in the context). */
export async function loginAdmin(page: Page) {
  const res = await page.request.post(`${BASE_URL}/api/admin/login`, {
    data: { username: TEST_ADMIN.username, password: TEST_ADMIN.password },
  });
  const body = await res.json().catch(() => ({} as any));
  if (body.token) {
    await page.context().addCookies([
      { name: 'admin-token', value: body.token, domain: new URL(BASE_URL).hostname, path: '/' },
    ]);
  }
  await page.addInitScript(
    (sess) => {
      localStorage.setItem('iran-ofogh-session', JSON.stringify(sess));
    },
    { id: '1', username: TEST_ADMIN.username, role: 'admin', name: TEST_ADMIN.username },
  );
  await page.goto(`${BASE_URL}/admin`);
  await page.waitForLoadState('networkidle');
}

/** Log in as a regular customer via the user login API. */
export async function loginAsUser(page: Page) {
  const res = await page.request.post(`${BASE_URL}/api/user/login`, {
    data: { identifier: TEST_USER.email, password: TEST_USER.password },
  });
  if (!res.ok()) {
    throw new Error(
      `Login failed (${res.status()}). A running dev server + DB seeded with TEST_USER is required.`,
    );
  }
  await page.goto(`${BASE_URL}/user`);
  await page.waitForLoadState('networkidle');
}
