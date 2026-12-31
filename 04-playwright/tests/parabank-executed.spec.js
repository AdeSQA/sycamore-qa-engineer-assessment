const { test, expect } = require('@playwright/test');
const { Bank, toCents } = require('../pages/bank');

const customer = { username: 'sycamoreQASS', password: 'DemoOnly!2026QA' };

test.describe('ParaBank executed assessment cases', () => {
  test('PB-01 login and accounts overview', async ({ page }) => {
    const bank = new Bank(page);
    await bank.login(customer.username, customer.password);
    const accounts = await bank.accounts();
    expect(accounts.length).toBeGreaterThanOrEqual(1);
    console.log(`PB-01 PASS accounts=${accounts.join('|')}`);
  });

  test('PB-02 open savings account', async ({ page }) => {
    const bank = new Bank(page);
    await bank.login(customer.username, customer.password);
    const before = await bank.accounts();
    const newId = await bank.openSavings(before[0]);
    expect(before).not.toContain(newId);
    console.log(`PB-02 PASS source=${before[0]} newSavings=${newId}`);
  });

  test('PB-03 transfer one dollar between owned accounts and reconcile balances', async ({ page }) => {
    const bank = new Bank(page);
    await bank.login(customer.username, customer.password);
    const accounts = await bank.accounts();
    expect(accounts.length).toBeGreaterThanOrEqual(2);
    const from = accounts[0];
    const to = accounts[1];
    const beforeFrom = await bank.balanceCents(from);
    const beforeTo = await bank.balanceCents(to);
    await bank.transfer(from, to, 100);
    await bank.overview();
    await expect.poll(() => bank.balanceCents(from)).toBe(beforeFrom - 100);
    await expect.poll(() => bank.balanceCents(to)).toBe(beforeTo + 100);
    const afterFrom = await bank.balanceCents(from);
    const afterTo = await bank.balanceCents(to);
    console.log(`PB-03 PASS from=${from} before=$${(beforeFrom / 100).toFixed(2)} after=$${(afterFrom / 100).toFixed(2)} to=${to} before=$${(beforeTo / 100).toFixed(2)} after=$${(afterTo / 100).toFixed(2)} amount=$1.00`);
  });

  test('PB-04 wrong password is rejected without authenticated navigation', async ({ page }) => {
    const bank = new Bank(page);
    await bank.login(customer.username, 'WrongPassword!2026');
    const body = await page.locator('body').innerText();
    expect(body).toMatch(/error|invalid|internal error/i);
    await expect(page.getByRole('link', { name: 'Accounts Overview', exact: true })).toHaveCount(0);
    console.log(`PB-04 PASS rejectedMessage=${JSON.stringify(body.match(/[^\n]*(?:error|invalid)[^\n]*/i)?.[0] || 'observed error response')}`);
  });
});
