package ng.sycamore.qa.tests;

import ng.sycamore.qa.pages.*;
import org.testng.annotations.Test;
import static org.testng.Assert.*;

public final class MobileTests extends BaseTest {
    private LoginPage startGuestCheckout() {
        CartPage cart = catalog.openProduct(config.get("demo.product")).addToCart().openCart();
        assertTrue(cart.isDisplayed(), "Cart must be shown");
        assertEquals(cart.productName(), config.get("demo.product"), "Selected product must appear in cart");
        LoginPage login = cart.proceedToCheckoutAsGuest();
        assertTrue(login.isDisplayed(), "Guest must authenticate before checkout");
        return login;
    }
    @Test
    public void validLoginSucceeds() {
        LoginPage login = startGuestCheckout();
        login.submit(config.get("demo.username"), config.get("demo.password"));
        assertTrue(login.addressPage().isDisplayed(), "Valid login should unlock shipping checkout");
        assertTrue(login.isGone(), "Login screen must be dismissed after successful authentication");
    }
    @Test
    public void wrongPasswordShowsError() {
        LoginPage login = catalog.openLoginFromMenu();
        assertTrue(login.isDisplayed(), "Login form must open");
        login.submit(config.get("demo.username"), config.get("demo.wrongPassword"));
        assertEquals(login.loginError(config.get("expected.loginError")), config.get("expected.loginError"),
            "Incorrect password should display the invalid credentials message");
        assertTrue(login.isDisplayed(), "Failed authentication should remain on login screen");
    }
    @Test
    public void emptyPaymentFormIsRejected() {
        LoginPage login = startGuestCheckout();
        login.submit(config.get("demo.username"), config.get("demo.password"));
        CheckoutAddressPage address = login.addressPage();
        assertTrue(address.isDisplayed(), "Shipping form must be visible");
        CheckoutPaymentPage payment = address.enterAddress(config);
        assertTrue(payment.isDisplayed(), "Payment stage must appear after valid shipping data");
        payment.submitEmptyForm();
        for (String field : new String[]{"Full Name", "Card Number", "Expiration Date", "Security Code"}) {
            assertEquals(payment.errorFor(field, config.get("expected.cardError")), config.get("expected.cardError"),
                "Blank " + field + " must show validation feedback");
        }
        assertTrue(payment.isDisplayed(), "Rejected payment must remain on payment screen");
        assertTrue(payment.reviewOrderNotShown(), "Empty card details must block order review");
    }
}
