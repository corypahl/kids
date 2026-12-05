package dev.corypahl.kidsplay;

import java.net.URI;

public final class NavigationPolicy {
    private NavigationPolicy() { }

    public static boolean isPlayUrl(String raw) {
        if (raw == null) return false;
        try {
            URI uri = new URI(raw).normalize();
            String path = uri.getPath();
            return "https".equalsIgnoreCase(uri.getScheme())
                && "kids.corypahl.dev".equalsIgnoreCase(uri.getHost())
                && uri.getUserInfo() == null
                && ("/play".equals(path) || (path != null && path.startsWith("/play/")));
        } catch (Exception ignored) { return false; }
    }

    public static boolean isApprovedBrowserCommand(String raw) {
        if (raw == null) return false;
        try {
            URI uri = new URI(raw);
            return "kidsplay".equals(uri.getScheme())
                && "approved-browser".equals(uri.getHost())
                && (uri.getPath() == null || uri.getPath().isEmpty())
                && uri.getUserInfo() == null && uri.getPort() == -1
                && uri.getQuery() == null && uri.getFragment() == null;
        } catch (Exception ignored) { return false; }
    }
}
