package ng.sycamore.qa.pages;

import io.appium.java_client.android.AndroidDriver;

public final class CheckoutPaymentPage extends BasePage {
    public CheckoutPaymentPage(AndroidDriver driver, long timeout) { super(driver, timeout); }
    public boolean isDisplayed() { return shown(acc("checkout payment screen")); }
    public CheckoutPaymentPage submitEmptyForm() { tap(acc("Review Order button")); return this; }
    public String errorFor(String field, String expected) { return waitForChildText(acc(field + "*-error-message"), expected, "Full Name".equals(field) ? "up" : "down"); }
    public boolean reviewOrderNotShown() { return absent(acc("checkout review order screen")); }
}
