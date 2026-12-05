# Tondelo Padel

Static English and Swiss German information, privacy and support pages for the Apple Watch and iPhone app. No build step. Open index.html locally.

The placeholder support@tondelo.app may not receive mail yet. Replace the visible addresses and mailto links in privacy.html, support.html and their de/ equivalents before launch.

For GitHub Pages, select Deploy from a branch, main, /(root). The custom 404 pages use a base URL so links resolve from nested missing paths. The site is served at https://tondelo.app (the `CNAME` file); the 404 base URLs and Open Graph image URLs point there.

DNS setup step by step: see `DNS.md`. In short: point the apex A records to 185.199.108.153, 185.199.109.153, 185.199.110.153 and 185.199.111.153. Add AAAA records 2606:50c0:8000::153, 2606:50c0:8001::153, 2606:50c0:8002::153 and 2606:50c0:8003::153. Once the certificate is ready, select Enforce HTTPS. The .app domain requires HTTPS.
