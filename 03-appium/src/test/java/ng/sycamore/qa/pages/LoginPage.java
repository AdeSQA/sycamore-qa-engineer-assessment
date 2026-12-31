package ng.sycamore.qa.pages;

import io.appium.java_client.android.AndroidDriver;

public final class LoginPage extends BasePage {
    public LoginPage(AndroidDriver driver, long timeout) { super(driver, timeout); }
    public boolean isDisplayed() { return shown(acc("login screen")); }
    public boolean isGone() { return absent(acc("login screen")); }
    public LoginPage submit(String username, String password) {
        fill(acc("Username input field"), username);
        fill(acc("Password input field"), password);
        tap(acc("Login button"));
        return this;
    }
    public String loginError(String expected) {
        return waitForChildText(acc("generic-error-message"), expected, "up");
    }
    public CheckoutAddressPage addressPage() { return new CheckoutAddressPage(driver, timeoutSeconds); }
}
