package ng.sycamore.qa.pages;

import io.appium.java_client.AppiumBy;
import io.appium.java_client.android.AndroidDriver;
import org.openqa.selenium.By;
import org.openqa.selenium.Dimension;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.WebDriverException;
import org.openqa.selenium.TimeoutException;
import org.openqa.selenium.StaleElementReferenceException;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;
import java.time.Duration;
import java.util.Map;

public abstract class BasePage {
    protected final AndroidDriver driver;
    protected final long timeoutSeconds;
    protected final WebDriverWait wait;

    protected BasePage(AndroidDriver driver, long timeoutSeconds) {
        this.driver = driver;
        this.timeoutSeconds = timeoutSeconds;
        this.wait = new WebDriverWait(driver, Duration.ofSeconds(timeoutSeconds));
        this.wait.ignoring(StaleElementReferenceException.class);
    }

    protected By acc(String label) { return AppiumBy.accessibilityId(label); }

    protected boolean shown(By locator) {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(locator)).isDisplayed();
    }

    protected boolean absent(By locator) {
        return wait.until(ExpectedConditions.invisibilityOfElementLocated(locator));
    }

    protected WebElement visibleWithScroll(By locator, String direction) {
        for (int attempt = 0; attempt <= 6; attempt++) {
            try {
                WebDriverWait shortWait = new WebDriverWait(driver, Duration.ofSeconds(2));
                return shortWait.until(ExpectedConditions.visibilityOfElementLocated(locator));
            } catch (TimeoutException e) {
                if (attempt == 6) break;
                Dimension screen = driver.manage().window().getSize();
                // Only scroll the content area; avoid fixed pixel coordinates.
                driver.executeScript("mobile: scrollGesture", Map.of(
                    "left", screen.width / 10, "top", screen.height * 18 / 100,
                    "width", screen.width * 8 / 10, "height", screen.height * 58 / 100,
                    "direction", direction, "percent", 0.7));
            }
        }
        throw new TimeoutException("Element not visible after bounded scrolling: " + locator);
    }

    protected void tap(By locator) {
        visibleWithScroll(locator, "down");
        wait.until(ExpectedConditions.elementToBeClickable(locator)).click();
    }

    protected void fill(By locator, String value) {
        WebElement field = visibleWithScroll(locator, "down");
        field.click();
        field.clear();
        field.sendKeys(value);
        try { if (driver.isKeyboardShown()) driver.hideKeyboard(); }
        catch (WebDriverException e) {
            if (driver.isKeyboardShown()) throw e;
        }
    }

    protected String waitForChildText(By container, String expected, String direction) {
        visibleWithScroll(container, direction);
        return wait.until(d -> {
            WebElement parent = d.findElement(container);
            for (WebElement child : parent.findElements(By.className("android.widget.TextView"))) {
                String text = child.getText().trim();
                if (expected.equals(text)) return text;
            }
            String text = parent.getText().trim();
            return expected.equals(text) ? text : null;
        });
    }
}
