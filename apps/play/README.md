# Appy Place

A separate React + Vite child-friendly app in the Kids monorepo. Web: `https://kids.corypahl.dev/play/`. Android package: `dev.corypahl.kidsplay`.

## Activities
- **Calm Timers:** 1-60 minute countdown with rain, ocean, breeze and three original gentle melodies generated locally by Web Audio. Start/pause/reset; audio stops when time expires.
- **Music Corner:** the same six locally-generated sounds and a parent-curated list of **visible official YouTube video embeds**. No YouTube Music scraping, stream extraction, hidden players or background YouTube playback.
- **Safe Browser:** Android-only integration that opens the existing Parental Control app's Chromium-based approved browser. This is intentionally unavailable on the desktop web preview, where an iframe cannot enforce the same protections.
- **Drawing Pad:** finger/mouse/stylus drawing, brush, eraser, automatic per-profile local draft, PNG export via browser download or supported native share.
- **Fidget Trading:** fictional single-player exchanges with a pretend character, rarity, collecting and gifts. No currency, chat, purchases or real peer interactions. Collection saved per child in device localStorage.

## Local development
Run `npm ci` at repo root, then `npm run dev --workspace kids-play`. Run `npm run lint --workspace kids-play`, `npm test --workspace kids-play`, and `npm run build --workspace kids-play`.

The app is independently deployed as Worker `kids-play` with the existing Kids gateway route `/play/*`; no new host or Zero Trust bypass. Configure existing Cloudflare access policy to cover this route. All user profile/game data stays on the device; no D1 schema required for v1.

## Curating YouTube videos
The Worker returns an empty list until a parent provides its optional **server-side** `PLAY_YOUTUBE_VIDEOS` variable. Example value:
```json
[{"id":"AAAAAAAAAAA","title":"Parent-reviewed video"}]
```
This is a format example, not a real playable video. You must review each video's content, embed availability and suitability yourself before setting actual IDs. You can set this with `wrangler secret put PLAY_YOUTUBE_VIDEOS --config apps/play/wrangler.jsonc` (or use an equivalent Workers environment binding). Only approved items render; children cannot browse arbitrary YouTube content from this page. The YouTube player itself still exposes YouTube-controlled UI and possible recommendations/ads; it must **not** be treated as a parental safety filter. Before enabling embeds in a child-directed app, review YouTube's child-directed API requirements, including self-designation, Made for Kids status, privacy and Google Play Families rules.

## Android integration
`apps/play/android` contains a small live-WebView shell loading `https://kids.corypahl.dev/play/`. Publishing web updates does not require a new Android build; a native capability change does. It launches the existing Parental Control `BrowserActivity` through a navigation scheme only from a trusted main-frame page. The companion PR in `corypahl/parental-control` must be installed before that feature works. The native browser remains responsible for all policy enforcement and usage accounting.

The app needs its own Play Console package registration. Use the existing Kids repo upload-key and publisher-service-account secrets. Internal testing publishing is manual and opt-in.

All app data is local. The timer and audio operate while the app is foregrounded; an OS suspension or process kill may stop them.

## Branding and icons
The app is **Appy Place**. The supplied square illustration is optimized at `public/appy-place.webp` for the web home, favicon, and installable web manifest, and reused for the Android adaptive launcher icon under `android/app/src/main/res/drawable/`. The technical Worker name `kids-play`, URL `/play/`, and Android application ID `dev.corypahl.kidsplay` intentionally stay unchanged to preserve integrations.
