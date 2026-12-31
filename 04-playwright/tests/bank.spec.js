const { test, expect } = require('@playwright/test');
const { Bank, fakeCustomer } = require('../pages/bank');

// Explicit opt-in to create fake records on this shared demo; no live run by the assistant.
test.skip(process.env.PARABANK_LIVE !== '1', 'Set PARABANK_LIVE=1 only after reviewing the specified demo and rules.');

test('01 · Register a unique user and verify account creation', async ({ page }) => {
  const bank = new Bank(page);
  await bank.register(fakeCustomer());
  expect(await bank.accounts(), 'Registration should create a demo account').not.toHaveLength(0);
});

test('02 · Reject a valid username with an incorrect password', async ({ page }) => {
  const bank = new Bank(page);
  const customer = fakeCustomer();
  await bank.register(customer);
  await bank.logout();
  await bank.login(customer.username, `${customer.password}-wrong`);
  await expect(page.getByText(/username and password could not be verified|invalid username or password|login information could not be verified/i), 'Incorrect password must show a login error').toBeVisible();
  await expect(page.getByRole('link', { name: 'Accounts Overview', exact: true }), 'Invalid login must not expose authenticated navigation').toHaveCount(0);
});

test('03 · Create a Savings account and verify the new account in overview', async ({ page }) => {
  const bank = new Bank(page);
  await bank.register(fakeCustomer());
  const initial = await bank.accounts();
  const newId = await bank.openSavings(initial[0]);
  expect(initial, 'Account number must be new').not.toContain(newId);
  await bank.overview();
  await expect(page.getByRole('table').getByRole('link', { name: newId, exact: true }), 'New Savings account missing in overview').toBeVisible();
});

test('04 · Transfer between two owned demo accounts and verify both balance changes', async ({ page }) => {
  const bank = new Bank(page);
  await bank.register(fakeCustomer());
  const [fromId] = await bank.accounts();
  const toId = await bank.openSavings(fromId);
  await bank.overview();
  const beforeFrom = await bank.balanceCents(fromId);
  const beforeTo = await bank.balanceCents(toId);
  const amount = 100; // $1.00; this ParaBank demo uses USD, not the fictional Naira feature in section 1
  expect(beforeFrom, 'Funding account must cover the small demo transfer').toBeGreaterThanOrEqual(amount);
  await bank.transfer(fromId, toId, amount);
  await bank.overview();
  // Retry only reads while the UI refreshes, never the transfer submission.
  await expect.poll(() => bank.balanceCents(fromId), { message: 'Sender must be debited exactly once' }).toBe(beforeFrom - amount);
  await expect.poll(() => bank.balanceCents(toId), { message: 'Recipient must be credited exactly once' }).toBe(beforeTo + amount);
});
