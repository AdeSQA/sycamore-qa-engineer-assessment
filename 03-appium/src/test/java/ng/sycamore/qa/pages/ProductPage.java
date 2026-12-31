package ng.sycamore.qa.pages;

import io.appium.java_client.android.AndroidDriver;

public final class ProductPage extends BasePage {
    public ProductPage(AndroidDriver driver, long timeout) { super(driver, timeout); }
    public boolean isDisplayed() { return shown(acc("product screen")); }
    public ProductPage addToCart() { tap(acc("Add To Cart button")); return this; }
    public CartPage openCart() { tap(acc("cart badge")); return new CartPage(driver, timeoutSeconds); }
}
