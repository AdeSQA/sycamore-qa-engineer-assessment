const { test, expect } = require('@playwright/test');

test('live observation · wrong password is rejected for SycamoreQA', async ({ page }) => {
  await page.goto('index.htm');
  const form = page.locator('form[name="login"]');
  await form.locator('input[name="username"]').fill('SycamoreQA');
  await form.locator('input[type="password"]').fill('DemoOnly!2026QA-wrong');
  await form.getByRole('button', { name: 'Log In', exact: true }).click();
  await expect(page.getByText(/an internal error has occurred and has been logged/i)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Accounts Overview', exact: true })).toHaveCount(0);
});
