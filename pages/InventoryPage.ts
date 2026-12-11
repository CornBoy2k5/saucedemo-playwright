import { expect, Locator, Page } from '@playwright/test';

export class InventoryPage {
  readonly sort: Locator;
  readonly cartLink: Locator;
  readonly inventoryItems: Locator;

  constructor(private page: Page) {
    this.sort = page.locator('[data-test="product-sort-container"]');
    this.cartLink = page.locator('[data-test="shopping-cart-link"]');
    this.inventoryItems = page.locator('[data-test="inventory-item"]');
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(/inventory\.html/);
    await expect(this.inventoryItems).toHaveCount(6);
  }

  async sortLowToHigh() {
    await this.sort.selectOption('lohi');
  }

  async pricesLowToHigh() {
    const values = await this.page.locator('[data-test="inventory-item-price"]').allTextContents();
    const prices = values.map((value) => Number(value.replace('$', '').trim()));
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  }

  async addBackpackAndBikeLight() {
    await this.page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
    await this.page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();
  }

  async openCart() {
    await this.cartLink.click();
  }
}
