# Appy Place Android shell

Package: `dev.corypahl.kidsplay`. This deliberately contains no bundled React assets: it loads the live Cloudflare deployment `https://kids.corypahl.dev/play/`, so frontend changes do not require another Play Store build.

It follows the existing Christmas Android Gradle, signing and Google Play Internal Testing setup, using the repo-level `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`, and `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON` secrets.

Only `https://kids.corypahl.dev/play/*` is allowed as top-level WebView content. The native `kidsplay://approved-browser` command is accepted only as a main-frame navigation from the trusted Appy Place origin. It launches the Parental Control app's existing browser Activity. Ensure its companion change has been installed first. The Appy Place APK does **not** bypass or modify the Parental Control kiosk rules; you must permit its package on the parent dashboard.

The native WebView is Chromium-based, but this app does not attempt to ship or maintain a custom Chromium fork. An unrestricted web browser or a plain React iframe would not meet the security requirements.

A child-directed app must be reviewed against Google Play Families and YouTube child-directed requirements before publishing. Google sign-in within embedded WebView may be restricted; verify existing Cloudflare Access policies admit the tablet application in a policy-compliant way, rather than embedding reusable bypass tokens.

## WebView refresh and stale 404 recovery

The wrapper always requests a new home document when the Android Activity is created rather than restoring a previously saved error document. Main-frame HTTP 4xx/5xx responses and network errors show a native **Try again** overlay. On returning to the foreground, a failed page is retried immediately; a healthy page is refreshed after two or more minutes away, so a quick app switch does not interrupt a timer. WebView uses network-first/no-cache resource loading. The WebView disk cache is independent from DOM localStorage, so this change does not wipe saved drawings or fidget collections.

The original installed APK does not have these native lifecycle changes; **merge the fix and install its newly built AAB/APK** to get the automatic behavior. As a one-time workaround, use Android Settings → Apps → Appy Place → Force stop, then relaunch; if it continues to show an old page, clear **cache** only, not **storage/data**.
