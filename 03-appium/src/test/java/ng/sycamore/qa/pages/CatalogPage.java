package ng.sycamore.qa.pages;

import io.appium.java_client.android.AndroidDriver;
import org.openqa.selenium.By;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.TimeoutException;
import org.openqa.selenium.support.ui.WebDriverWait;
import java.time.Duration;

public final class CatalogPage extends BasePage {
    public CatalogPage(AndroidDriver driver, long timeout) { super(driver, timeout); }
    public boolean isDisplayed() { return shown(acc("products screen")); }
    public ProductPage openProduct(String name) {
        // Accessibility ID identifies item labels. Since labels repeat, match exact product text.
        WebElement item;
        try {
            item = new WebDriverWait(driver, Duration.ofSeconds(3)).until(d ->
                d.findElements(acc("store item text")).stream()
                 .filter(e -> e.isDisplayed() && name.equals(e.getText())).findFirst().orElse(null));
        } catch (TimeoutException e) {
            // Some Android React Native builds group the label under its store item.
            // Fall back to the source-verified parent locator only when accessibility lookup fails.
            if (name.contains("'")) throw new IllegalArgumentException("Choose a simple demo product label", e);
            By parent = By.xpath("//android.widget.TextView[@text='" + name + "']/ancestor::*[@content-desc='store item']");
            item = visibleWithScroll(parent, "down");
        }
        item.click();
        ProductPage product = new ProductPage(driver, timeoutSeconds);
        product.isDisplayed();
        return product;
    }
    public LoginPage openLoginFromMenu() {
        tap(acc("open menu"));
        tap(acc("menu item log in"));
        return new LoginPage(driver, timeoutSeconds);
    }
}
