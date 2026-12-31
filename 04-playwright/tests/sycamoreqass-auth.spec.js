const { test, expect } = require('@playwright/test');

test.skip(process.env.PARABANK_LIVE !== '1', 'Set PARABANK_LIVE=1 for the approved fictitious demo run.');

test('SycamoreQASS · registration and rejected wrong-password login', async ({ page }) => {
  const username = 'sycamoreQASS';
  const password = 'DemoOnly!2026QA';
  await page.goto('index.htm');
  await page.getByRole('link', { name: 'Register', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Signing up is easy!' })).toBeVisible();
  const fields = [
    ['First Name:', 'Demo'], ['Last Name:', 'Candidate'], ['Address:', '100 Example Lane'],
    ['City:', 'Testville'], ['State:', 'CA'], ['Zip Code:', '00000'], ['Phone #:', '5550100100'],
    ['SSN:', '000-00-0000'], ['Username:', username], ['Password:', password], ['Confirm:', password]
  ];
  for (const [label, value] of fields) {
    const row = page.locator('form#customerForm').getByRole('row').filter({ has: page.getByText(label, { exact: true }) });
    const field = ['Password:', 'Confirm:'].includes(label) ? row.locator('input[type="password"]') : row.getByRole('textbox');
    await field.fill(value);
  }
  await page.getByRole('button', { name: 'Register', exact: true }).click();
  const body = await page.locator('body').innerText();
  const registered = /account was created successfully/i.test(body) && new RegExp(`Welcome ${username}`).test(body);
  const alreadyExists = /already exists/i.test(body);
  expect(registered || alreadyExists, 'Registration must either create the fictitious user or report that it already exists').toBeTruthy();

  if (await page.getByRole('link', { name: 'Log Out', exact: true }).count()) {
    await page.getByRole('link', { name: 'Log Out', exact: true }).click();
  }
  await page.goto('index.htm');
  const login = page.locator('form[name="login"]');
  await login.locator('input[name="username"]').fill(username);
  await login.locator('input[type="password"]').fill(`${password}-wrong`);
  await login.getByRole('button', { name: 'Log In', exact: true }).click();
  await expect(page.getByText(/an internal error has occurred and has been logged|username and password could not be verified|invalid username or password|login information could not be verified/i)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Accounts Overview', exact: true })).toHaveCount(0);
});
