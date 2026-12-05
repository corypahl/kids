package dev.corypahl.kidsplay;

/** Decides when a live WebView should refresh after returning from the background. */
public final class RefreshPolicy {
    public static final long REFRESH_AFTER_BACKGROUND_MS = 2 * 60 * 1000L;

    private RefreshPolicy() { }

    public static boolean shouldRefresh(boolean failedPage, long backgroundDurationMs) {
        return failedPage || backgroundDurationMs >= REFRESH_AFTER_BACKGROUND_MS;
    }
}
