package ng.sycamore.qa.pages;

import io.appium.java_client.android.AndroidDriver;

public final class CartPage extends BasePage {
    public CartPage(AndroidDriver driver, long timeout) { super(driver, timeout); }
    public boolean isDisplayed() { return shown(acc("cart screen")); }
    public String productName() { return wait.until(d -> {
        String name = d.findElement(acc("product label")).getText();
        return name.isBlank() ? null : name;
    }); }
    public LoginPage proceedToCheckoutAsGuest() {
        tap(acc("Proceed To Checkout button"));
        return new LoginPage(driver, timeoutSeconds);
    }
}
