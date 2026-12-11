import { expect, Locator, Page } from '@playwright/test';

export class CheckoutPage {
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly postalCode: Locator;
  readonly continueButton: Locator;
  readonly finishButton: Locator;
  readonly error: Locator;

  constructor(private page: Page) {
    this.firstName = page.locator('[data-test="firstName"]');
    this.lastName = page.locator('[data-test="lastName"]');
    this.postalCode = page.locator('[data-test="postalCode"]');
    this.continueButton = page.locator('[data-test="continue"]');
    this.finishButton = page.locator('[data-test="finish"]');
    this.error = page.locator('[data-test="error"]');
  }

  async enterCustomer(firstName: string, lastName: string, postalCode = '') {
    await this.firstName.fill(firstName);
    await this.lastName.fill(lastName);
    if (postalCode) await this.postalCode.fill(postalCode);
  }

  async continueToOverview() {
    await this.continueButton.click();
  }

  async expectPostalCodeError() {
    await expect(this.error).toHaveText('Error: Postal Code is required');
  }

  async expectTotals() {
    await expect(this.page.locator('[data-test="subtotal-label"]')).toHaveText('Item total: $39.98');
    await expect(this.page.locator('[data-test="tax-label"]')).toHaveText('Tax: $3.20');
    await expect(this.page.locator('[data-test="total-label"]')).toHaveText('Total: $43.18');
  }

  async finish() {
    await this.finishButton.click();
  }

  async expectComplete() {
    await expect(this.page.locator('[data-test="complete-header"]')).toHaveText('Thank you for your order!');
  }
}
