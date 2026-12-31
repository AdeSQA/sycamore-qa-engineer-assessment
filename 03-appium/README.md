# 03 — Android mobile automation (AI-assisted review draft)

This Maven/Page Object Model exercise was drafted with AI for review and practice. It is **not evidence that the candidate personally ran the tests**. Review the code, make it your own only if the employer permits AI assistance, and execute it before reporting results. Do not fabricate screenshots, time logs or passes.

## Scope and status

Target: Sauce Labs **My Demo App RN v1.3.0**, APK build 244. Three independent TestNG tests:

1. Add the configured demo product to the cart, proceed to checkout, enter public valid demo credentials and verify the shipping screen appears and login disappears.
2. Open the login page, supply the valid public username with an incorrect password, verify the specific credential error and verify that login stays open.
3. Add the product to cart, authenticate, supply synthetic shipping data, submit the empty card form, assert all four validation messages and verify no review screen appeared. No order is placed.

**Runtime status:** EXECUTED — the Android 11/API 30 emulator was booted, ADB recognized the device, Appium 2.19.0 loaded UiAutomator2 4.2.9, and Maven/TestNG completed 3 tests with 3 passed and 0 failed. The console summary is in `verification.txt`; the copied report is under `evidence/appium/`. No purchase, real card, or live transaction was attempted.

## Setup on Windows (or another local development machine)

- JDK 11+; Maven 3.9+; Node.js 18/20 (Appium 2).
- Android Studio with SDK Platform Tools, SDK Build Tools, Android Emulator and one Android Virtual Device (for example Pixel 5, API 33, portrait).
- Make `java`, `mvn`, `node`, `npm` and `adb` available in PATH. Use `ANDROID_HOME` for the SDK and `JAVA_HOME` for the JDK.
- Appium 2 plus a compatible UiAutomator2 3.x or 4.x driver (avoid current driver major versions requiring newer Appium).
- Download the exact [assessment APK](https://github.com/saucelabs/my-demo-app-rn/releases/download/v1.3.0/Android-MyDemoAppRN.1.3.0.build-244.apk) to `apps/Android-MyDemoAppRN.1.3.0.build-244.apk`. No APK is included in this draft.

Open a terminal:

```sh
npm install -g appium@2.19.0
appium driver install uiautomator2@4.2.9
appium driver doctor uiautomator2
adb devices
appium
```

Launch one booted emulator with Android Studio Device Manager before running `adb devices`. Keep Appium running in its own terminal. Default local endpoint is http://127.0.0.1:4723 (Appium 2 uses root path, no /wd/hub). These dependency pins were used for the recorded local run. The APK is intentionally excluded from the filtered repository because it is an installation asset, not a report deliverable.

Open a second terminal in this folder:

```sh
mvn clean test
```

If there are several connected emulators, select the intended one:

```sh
mvn clean test -Ddevice.udid=emulator-5554
```

For a compile-only check, with no device:

```sh
mvn -DskipTests test-compile
```

Maven TestNG results appear under `target/surefire-reports/`. Failed tests attempt a screenshot under `target/screenshots/`. Use the actual result; do not mark not-run cases as passes.

## Design

- `BaseTest`: fresh install/reset before each test and always quits the driver after it. Use a disposable emulator: full reset removes this demo app's data.
- `BasePage`: explicit waits, bounded scrolling for off-screen controls, no Thread.sleep.
- Page classes: Catalog, Product, Cart, Login, CheckoutAddress, CheckoutPayment.
- `TestConfig`: public demo data and dummy address in `src/test/resources/config.properties`; JVM properties can override configuration. Never use real data.
- Accessibility IDs first. On Android the source sets accessibilityLabel from translated test properties. Only when repeated item-label accessibility lookup fails, the catalog uses a product-specific XPath fallback based on the official E2E selector approach.
- Exact validation strings come from official English translations; check emulator language is English. The expected child error is read within the accessibility-labelled error container, not merely inferred from container presence.
- Appium client 9.2.3 and Selenium 4.19.1 pinned to a documented compatible pairing; tests are Java 11 compatible.

## Official references examined

- [Sauce Labs RN v1.3.0 release](https://github.com/saucelabs/my-demo-app-rn/releases/tag/v1.3.0) (commit c734f3f82cf0c6685b64ee3076f3bc9ee6f14e12)
- [English strings and labels](https://github.com/saucelabs/my-demo-app-rn/blob/v1.3.0/src/config/translations/en.ts)
- [Android accessibility implementation](https://github.com/saucelabs/my-demo-app-rn/blob/v1.3.0/src/config/TestProperties.ts)
- [Credential verification](https://github.com/saucelabs/my-demo-app-rn/blob/v1.3.0/src/utils/Credentials.ts)
- [Checkout payment behavior](https://github.com/saucelabs/my-demo-app-rn/blob/v1.3.0/src/containers/CheckoutPaymentPage.tsx)
- [Appium client compatibility](https://github.com/appium/java-client/blob/master/docs/compatibility.md)

## Follow-up interview points

Explain why fresh state avoids ordering dependencies; why waiting for the address screen plus cart context demonstrates actual guest login; how accessibility IDs differ from resource IDs; why short bounded waits beat sleeps; how error labels are scoped; and how the test avoids payment submission or putting real data into a public demo.
