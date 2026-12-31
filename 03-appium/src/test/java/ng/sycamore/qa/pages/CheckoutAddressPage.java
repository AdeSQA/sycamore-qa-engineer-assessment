package ng.sycamore.qa.pages;

import io.appium.java_client.android.AndroidDriver;
import ng.sycamore.qa.config.TestConfig;

public final class CheckoutAddressPage extends BasePage {
    public CheckoutAddressPage(AndroidDriver driver, long timeout) { super(driver, timeout); }
    public boolean isDisplayed() { return shown(acc("checkout address screen")); }
    public CheckoutPaymentPage enterAddress(TestConfig data) {
        fill(acc("Full Name* input field"), data.get("address.name"));
        fill(acc("Address Line 1* input field"), data.get("address.line1"));
        fill(acc("City* input field"), data.get("address.city"));
        fill(acc("Zip Code* input field"), data.get("address.zip"));
        fill(acc("Country* input field"), data.get("address.country"));
        tap(acc("To Payment button"));
        return new CheckoutPaymentPage(driver, timeoutSeconds);
    }
}
