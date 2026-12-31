const { test, expect } = require('@playwright/test');
const { Bank } = require('../pages/bank');

test.skip(process.env.PARABANK_LIVE !== '1', 'Set PARABANK_LIVE=1 for the approved fictitious demo run.');

test('SycamoreQASS · register, authenticate, open savings, and transfer', async ({ page }) => {
  const bank = new Bank(page);
  const customer = {
    firstName: 'Demo', lastName: 'Candidate', street: '100 Example Lane',
    city: 'Testville', state: 'CA', zip: '00000', phone: '5550100100',
    ssn: '000-00-0000', username: 'sycamoreQASS', password: 'DemoOnly!2026QA'
  };

  await bank.home();
  await page.getByRole('link', { name: 'Register', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Signing up is easy!' })).toBeVisible();
  const fields = [
    ['First Name:', customer.firstName], ['Last Name:', customer.lastName],
    ['Address:', customer.street], ['City:', customer.city], ['State:', customer.state],
    ['Zip Code:', customer.zip], ['Phone #:', customer.phone], ['SSN:', customer.ssn],
    ['Username:', customer.username], ['Password:', customer.password], ['Confirm:', customer.password]
  ];
  for (const [label, value] of fields) {
    const row = page.locator('form#customerForm').getByRole('row').filter({ has: page.getByText(label, { exact: true }) });
    const field = ['Password:', 'Confirm:'].includes(label) ? row.locator('input[type="password"]') : row.getByRole('textbox');
    await field.fill(value);
  }
  await page.getByRole('button', { name: 'Register', exact: true }).click();

  const registered = await page.getByRole('heading', { name: `Welcome ${customer.username}`, exact: true }).isVisible().catch(() => false);
  if (!registered) {
    const registrationError = await page.locator('body').innerText();
    if (!/already exists/i.test(registrationError)) throw new Error(`Registration failed without an existing-user message: ${registrationError.slice(0, 500)}`);
    await bank.login(customer.username, customer.password);
  }
  await expect(page.getByRole('link', { name: 'Accounts Overview', exact: true })).toBeVisible();

  const initial = await bank.accounts();
  const newId = await bank.openSavings(initial[0]);
  expect(initial).not.toContain(newId);
  await bank.overview();
  const beforeFrom = await bank.balanceCents(initial[0]);
  const beforeTo = await bank.balanceCents(newId);
  console.log(`PARABANK_BEFORE from=${initial[0]} balanceCents=${beforeFrom} to=${newId} balanceCents=${beforeTo}`);
  expect(beforeFrom).toBeGreaterThanOrEqual(100);
  await bank.transfer(initial[0], newId, 100);
  await bank.overview();
  await expect.poll(() => bank.balanceCents(initial[0])).toBe(beforeFrom - 100);
  const afterFrom = await bank.balanceCents(initial[0]);
  const afterTo = await bank.balanceCents(newId);
  console.log(`PARABANK_AFTER from=${initial[0]} balanceCents=${afterFrom ?? (beforeFrom - 100)} to=${newId} balanceCents=${afterTo}`);
  expect(afterTo).toBe(beforeTo + 100);
});
