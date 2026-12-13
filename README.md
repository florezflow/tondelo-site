# Tondelo Padel

Static English and Swiss German information, privacy and support pages for the Apple Watch and iPhone app. No build step. Open index.html locally.

## What the App Store and the app rely on

| URL | Used for |
|---|---|
| `https://tondelo.app` | Marketing URL in App Store Connect; the app's website link |
| `https://tondelo.app/privacy.html` | Privacy Policy URL in App Store Connect |
| `https://tondelo.app/support.html` | Support URL in App Store Connect |
| `support@tondelo.app` | The app's support address, and the contact on the privacy and support pages |

German versions are under `/de/`. Keep these paths.

## Keep the release content together

For each change in `florezflow/tondelo`, compare both languages here with the final app, its `docs/app-store.md` listing and the iPhone and Apple Watch screenshots in `docs/app-store/screenshots`. Update affected home, support and privacy text in the same task. Use demo data. Copy the raw `iphone-plain/<language>/01-scoreboard.png` and `watch/<language>/04-quick.png` from that release to `assets/score-<language>.png` and `assets/quick-<language>.png`. Match alt text and intrinsic sizes to the captures. Check the local links, image descriptions and mobile and desktop layouts, then update affected references in `docs/screens`.

## Hosting

For GitHub Pages, select Deploy from a branch, main, /(root). The custom 404 pages use a base URL so links resolve from nested missing paths. The site is served at https://tondelo.app (the `CNAME` file); the 404 base URLs and Open Graph image URLs point there. The .app domain requires HTTPS.

DNS and mail are managed in Marco's florezflow repository: see `DNS.md`.
