import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';

const password = 'secret_sauce';

async function login(page: any) {
  const login = new LoginPage(page);
  await login.open();
  await login.login('standard_user', password);
  return new InventoryPage(page);
}

test.describe('SauceDemo', () => {
  test('đăng nhập thành công', async ({ page }) => {
    const inventory = await login(page);
    await inventory.expectLoaded();
    await expect(inventory.inventoryItems).toHaveCount(6); // Sửa lại số lượng sản phẩm mong đợi
  });

  test('tài khoản bị khóa', async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login('locked_out_user', password);
    await login.expectError('Sorry, this user has been locked out');
  });

  test('sai mật khẩu', async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login('standard_user', 'wrong_password');
    await login.expectError('Username and password do not match');
  });

  test('sắp xếp giá thấp đến cao', async ({ page }) => {
    const inventory = await login(page);
    await inventory.sortLowToHigh();
    await inventory.pricesLowToHigh();
  });

  test('thêm Backpack và Bike Light vào giỏ', async ({ page }) => {
    const inventory = await login(page);
    await inventory.addBackpackAndBikeLight();
    await inventory.openCart();

    const cart = new CartPage(page);
    await cart.expectItemCount(2);
  });

  test('xóa sản phẩm khỏi giỏ', async ({ page }) => {
    const inventory = await login(page);
    await inventory.addBackpackAndBikeLight();
    await inventory.openCart();

    const cart = new CartPage(page);
    await cart.removeBackpack();
    await cart.expectItemCount(1);
  });

  test('thanh toán thiếu Postal Code báo lỗi', async ({ page }) => {
    const inventory = await login(page);
    await inventory.addBackpackAndBikeLight();
    await inventory.openCart();

    const cart = new CartPage(page);
    await cart.checkout();

    const checkout = new CheckoutPage(page);
    await checkout.enterCustomer('John', 'Doe');
    await checkout.continueToOverview();
    await checkout.expectPostalCodeError();
  });

  test('mua hàng hai sản phẩm với tổng tiền chính xác', async ({ page }) => {
    const inventory = await login(page);
    await inventory.addBackpackAndBikeLight();
    await inventory.openCart();

    const cart = new CartPage(page);
    await cart.checkout();

    const checkout = new CheckoutPage(page);
    await checkout.enterCustomer('John', 'Doe', '700000');
    await checkout.continueToOverview();
    await checkout.expectTotals();
    await checkout.finish();
    await checkout.expectComplete();
  });
});
