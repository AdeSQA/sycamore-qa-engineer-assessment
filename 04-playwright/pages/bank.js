const { expect } = require('@playwright/test');
const { randomBytes } = require('node:crypto');

// PARA BANK IS A SHARED PUBLIC DEMO; use fabricated data, never real records.
function fakeCustomer() {
  return {
    firstName: 'Demo', lastName: 'Candidate', street: '100 Example Lane',
    city: 'Testville', state: 'CA', zip: '00000', phone: '5550100100',
    ssn: '000-00-0000', username: `qa_${Date.now()}_${randomBytes(5).toString('hex')}`,
    password: `DemoOnly!${randomBytes(6).toString('hex')}`
  };
}

function toCents(value) {
  const normalized = value.trim().replace(/[$,\s]/g, '');
  if (!/^-?\d+\.\d{2}$/.test(normalized)) throw new Error(`Unexpected demo balance: ${value}`);
  return Math.round(Number(normalized) * 100);
}

class Bank {
  constructor(page) { this.page = page; }
  async home() { await this.page.goto('index.htm'); }
  loginForm() { return this.page.locator('form[name="login"]'); }
  async login(username, password) {
    await this.home();
    const form = this.loginForm();
    // The demo renders plain text rather than associated <label>s on its inputs.
    // Scope to the known login form and use the accessible textbox/button where possible.
    await form.locator('input[name="username"]').fill(username);
    await form.locator('input[type="password"]').fill(password);
    await form.getByRole('button', { name: 'Log In', exact: true }).click();
  }
  registrationRow(label) {
    // Spring JSP renders field labels as table text; constrain the otherwise unlabeled input
    // by exact visible row label, not by a positional XPath.
    return this.page.locator('form#customerForm').getByRole('row').filter({
      has: this.page.getByText(label, { exact: true })
    });
  }
  async register(customer) {
    await this.home();
    await this.page.getByRole('link', { name: 'Register', exact: true }).click();
    await expect(this.page.getByRole('heading', { name: 'Signing up is easy!' })).toBeVisible();
    const fields = [
      ['First Name:', customer.firstName], ['Last Name:', customer.lastName],
      ['Address:', customer.street], ['City:', customer.city], ['State:', customer.state],
      ['Zip Code:', customer.zip], ['Phone #:', customer.phone], ['SSN:', customer.ssn],
      ['Username:', customer.username], ['Password:', customer.password], ['Confirm:', customer.password]
    ];
    for (const [label, value] of fields) {
      const row = this.registrationRow(label);
      // Password inputs have no implicit ARIA role; use a scoped input fallback.
      const field = ['Password:', 'Confirm:'].includes(label) ? row.locator('input[type="password"]') : row.getByRole('textbox');
      await field.fill(value);
    }
    await this.page.getByRole('button', { name: 'Register', exact: true }).click();
    await expect(this.page.getByRole('heading', { name: `Welcome ${customer.username}`, exact: true }), 'Unique user was not greeted after registration').toBeVisible();
    await expect(this.page.getByText(/account was created successfully/i), 'Registration did not confirm account creation').toBeVisible();
  }
  async logout() { await this.page.getByRole('link', { name: 'Log Out', exact: true }).click(); }
  async overview() {
    await this.page.getByRole('link', { name: 'Accounts Overview', exact: true }).click();
    await expect(this.page.getByRole('heading', { name: 'Accounts Overview', exact: true })).toBeVisible();
    const accountLinks = this.page.getByRole('table').getByRole('link', { name: /^\d+$/ });
    await expect(accountLinks.first(), 'No funded demo account appeared').toBeVisible();
    return accountLinks;
  }
  async accounts() {
    const links = await this.overview();
    const ids = (await links.allTextContents()).map(id => id.trim());
    expect(ids.length, 'At least one account should be present').toBeGreaterThanOrEqual(1);
    return ids;
  }
  async balanceCents(id) {
    const row = this.page.getByRole('row').filter({ has: this.page.getByRole('link', { name: id, exact: true }) });
    await expect(row).toBeVisible();
    return toCents(await row.getByRole('cell').nth(1).innerText());
  }
  async openSavings(fromId) {
    await this.page.getByRole('link', { name: 'Open New Account', exact: true }).click();
    await expect(this.page.getByRole('heading', { name: 'Open New Account', exact: true })).toBeVisible();
    const boxes = this.page.getByRole('combobox');
    // Source order: account type, funding account. Neither select has an associated label.
    await expect(boxes).toHaveCount(2);
    await boxes.nth(0).selectOption({ label: 'SAVINGS' });
    await boxes.nth(1).selectOption(fromId);
    await this.page.getByRole('button', { name: 'Open New Account', exact: true }).click();
    await expect(this.page.getByRole('heading', { name: 'Account Opened!', exact: true }), 'Open Savings account did not succeed').toBeVisible();
    const accountLink = this.page.getByRole('link', { name: /^\d+$/ });
    await expect(accountLink).toBeVisible();
    return (await accountLink.innerText()).trim();
  }
  async transfer(fromId, toId, amountCents) {
    expect(fromId, 'Do not transfer to the same demo account').not.toBe(toId);
    expect(amountCents, 'Use a small positive demo transfer').toBeGreaterThan(0);
    await this.page.getByRole('link', { name: 'Transfer Funds', exact: true }).click();
    await expect(this.page.getByRole('heading', { name: 'Transfer Funds', exact: true })).toBeVisible();
    const form = this.page.locator('form#transferForm');
    await form.getByRole('textbox').fill((amountCents / 100).toFixed(2));
    const boxes = form.getByRole('combobox');
    await expect(boxes).toHaveCount(2);
    await boxes.nth(0).selectOption(fromId);
    await boxes.nth(1).selectOption(toId);
    await form.getByRole('button', { name: 'Transfer', exact: true }).click();
    await expect(this.page.getByRole('heading', { name: 'Transfer Complete!', exact: true }), 'Transfer did not show successful completion').toBeVisible();
    await expect(this.page.getByText(new RegExp(`has been transferred from account #${fromId} to account #${toId}`, 'i'))).toBeVisible();
  }
}
module.exports = { Bank, fakeCustomer, toCents };
