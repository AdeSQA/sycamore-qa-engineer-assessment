package ng.sycamore.qa.tests;

import io.appium.java_client.android.AndroidDriver;
import io.appium.java_client.android.options.UiAutomator2Options;
import ng.sycamore.qa.config.TestConfig;
import ng.sycamore.qa.pages.CatalogPage;
import org.testng.annotations.*;
import org.testng.ITestResult;
import org.openqa.selenium.OutputType;
import java.nio.file.*;
import java.time.Duration;
import java.net.URI;

public abstract class BaseTest {
    protected TestConfig config;
    protected AndroidDriver driver;
    protected CatalogPage catalog;

    @BeforeMethod(alwaysRun = true)
    public void setup() throws Exception {
        config = new TestConfig();
        Path apk = Path.of(config.get("app.path")).toAbsolutePath().normalize();
        if (!Files.isRegularFile(apk)) throw new IllegalStateException("Download assessment APK to " + apk);
        UiAutomator2Options options = new UiAutomator2Options()
            .setDeviceName(config.get("device.name"))
            .setApp(apk.toString())
            .setNoReset(false)
            .setFullReset(true)
            .setAutoGrantPermissions(true);
        String udid = System.getProperty("device.udid");
        if (udid != null && !udid.isBlank()) options.setUdid(udid);
        if (!config.get("appium.url").startsWith("http://127.0.0.1:") &&
            !config.get("appium.url").startsWith("http://localhost:")) {
            throw new IllegalArgumentException("Only local Appium servers are supported by this exercise.");
        }
        driver = new AndroidDriver(URI.create(config.get("appium.url")).toURL(), options);
        driver.manage().timeouts().implicitlyWait(Duration.ZERO);
        catalog = new CatalogPage(driver, config.waitSeconds());
        catalog.isDisplayed();
    }

    @AfterMethod(alwaysRun = true)
    public void tearDown(ITestResult result) {
        if (driver == null) return;
        try {
            if (!result.isSuccess()) {
                try {
                    Path dir = Path.of("target", "screenshots");
                    Files.createDirectories(dir);
                    Files.write(dir.resolve(result.getMethod().getMethodName() + ".png"),
                        driver.getScreenshotAs(OutputType.BYTES));
                } catch (Exception e) {
                    System.err.println("Screenshot capture unavailable: " + e.getMessage());
                }
            }
        } finally {
            driver.quit();
            driver = null;
        }
    }
}
