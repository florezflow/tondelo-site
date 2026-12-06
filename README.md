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

## Hosting

For GitHub Pages, select Deploy from a branch, main, /(root). The custom 404 pages use a base URL so links resolve from nested missing paths. The site is served at https://tondelo.app (the `CNAME` file); the 404 base URLs and Open Graph image URLs point there. The .app domain requires HTTPS.

DNS and mail are managed in Marco's florezflow repository: see `DNS.md`.

## Before launch

- Send a test mail to `support@tondelo.app` and check that it arrives.
