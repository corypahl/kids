# Play Studio Android shell

Package: `dev.corypahl.kidsplay`. This deliberately contains no bundled React assets: it loads the live Cloudflare deployment `https://kids.corypahl.dev/play/`, so frontend changes do not require another Play Store build.

It follows the existing Christmas Android Gradle, signing and Google Play Internal Testing setup, using the repo-level `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`, and `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON` secrets.

Only `https://kids.corypahl.dev/play/*` is allowed as top-level WebView content. The native `kidsplay://approved-browser` command is accepted only as a main-frame navigation from the trusted Play Studio origin. It launches the Parental Control app's existing browser Activity. Ensure its companion change has been installed first. The Play Studio APK does **not** bypass or modify the Parental Control kiosk rules; you must permit its package on the parent dashboard.

The native WebView is Chromium-based, but this app does not attempt to ship or maintain a custom Chromium fork. An unrestricted web browser or a plain React iframe would not meet the security requirements.

A child-directed app must be reviewed against Google Play Families and YouTube child-directed requirements before publishing. Google sign-in within embedded WebView may be restricted; verify existing Cloudflare Access policies admit the tablet application in a policy-compliant way, rather than embedding reusable bypass tokens.
