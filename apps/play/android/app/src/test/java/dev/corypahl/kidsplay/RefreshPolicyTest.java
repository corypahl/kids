package dev.corypahl.kidsplay;

import org.junit.Test;
import static org.junit.Assert.*;

public class RefreshPolicyTest {
    @Test public void retriesFailedPageEvenAfterBriefBackground() {
        assertTrue(RefreshPolicy.shouldRefresh(true, 100));
        assertTrue(RefreshPolicy.shouldRefresh(true, 0));
    }

    @Test public void preservesRunningActivityOnShortAppSwitch() {
        assertFalse(RefreshPolicy.shouldRefresh(false, 0));
        assertFalse(RefreshPolicy.shouldRefresh(false, 30_000));
        assertFalse(RefreshPolicy.shouldRefresh(false,
            RefreshPolicy.REFRESH_AFTER_BACKGROUND_MS - 1));
    }

    @Test public void refreshesHealthyPageAfterExtendedBackground() {
        assertTrue(RefreshPolicy.shouldRefresh(false,
            RefreshPolicy.REFRESH_AFTER_BACKGROUND_MS));
        assertTrue(RefreshPolicy.shouldRefresh(false, 900_000));
    }
}
