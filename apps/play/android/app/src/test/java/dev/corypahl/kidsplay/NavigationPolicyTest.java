package dev.corypahl.kidsplay;

import org.junit.Test;
import static org.junit.Assert.*;

public class NavigationPolicyTest {
    @Test public void keepsOnlyPlayPagesInsideApp() {
        assertTrue(NavigationPolicy.isPlayUrl("https://kids.corypahl.dev/play/"));
        assertTrue(NavigationPolicy.isPlayUrl("https://kids.corypahl.dev/play/drawing"));
        assertFalse(NavigationPolicy.isPlayUrl("https://kids.corypahl.dev/christmas/"));
        assertFalse(NavigationPolicy.isPlayUrl("https://kids.corypahl.dev/play-malicious/"));
        assertFalse(NavigationPolicy.isPlayUrl("https://kids.corypahl.dev.evil.com/play/"));
        assertFalse(NavigationPolicy.isPlayUrl("http://kids.corypahl.dev/play/"));
        assertFalse(NavigationPolicy.isPlayUrl("https://evil@kids.corypahl.dev/play/"));
        assertFalse(NavigationPolicy.isPlayUrl("javascript:alert(1)"));
    }
    @Test public void allowsOnlyExactNativeBrowserCommand() {
        assertTrue(NavigationPolicy.isApprovedBrowserCommand("kidsplay://approved-browser"));
        assertFalse(NavigationPolicy.isApprovedBrowserCommand("kidsplay://approved-browser.evil.com"));
        assertFalse(NavigationPolicy.isApprovedBrowserCommand("kidsplay://approved-browser?url=https://evil.com"));
        assertFalse(NavigationPolicy.isApprovedBrowserCommand("intent://approved-browser"));
    }
}
