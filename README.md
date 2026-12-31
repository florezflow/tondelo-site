# Tondelo Padel

Open `index.html`, `de/index.html`, `es/index.html` or `pt/index.html` locally. The site has no build step, external scripts, tracking or browser storage. Without JavaScript, visitors see the app captures and can read the features, FAQ, support and privacy pages.

## Test the demo

Run `node --test` to check scoring, language links and the localized demo copy. The preview starts at 30–40 in the second set, three rallies after the 30–0 release capture, so either tap demonstrates deuce or a game. The Apple Watch and iPhone views share a rally log until the set ends. The walkthrough has its own log. Check changes against ScoringKit in `florezflow/tondelo`.

Use the app’s mid-match fixture for comparison. Sam and Alex won the first set 6–4 and lead 4–3 in the second. Sam served first, so Ines serves now, followed by Alex, Jo and Sam. The names stay in lineup order. Check the white ball and the single bracket on both sides, then the two shorter brackets at Golden point and Star point. After scoring, the bracket button next to Undo moves only the opponents’ brackets on Apple Watch. The demo plays as Alex. Only a win for Sam and Alex ends the match and triggers the bounce, which is skipped with reduced motion.

With Playwright and its WebKit and Chromium browsers installed, run `node tests/touch.cjs` to check taps, swipes, keyboard scoring, team colours, language switching and the translated walkthrough. Touch browsers can keep a button hovered after a tap. Check the colours at advantage and again after the game.

In all four languages, tap each team, swipe towards a team to undo its last point, tab past each board to undo either pair’s last point with Enter or Space, try all three rules and switch colours. Check the walkthrough with reduced motion and keyboard navigation. Verify the feature images, FAQ, language links and mobile menu.

## What the App Store and the app rely on

| URL | Used for |
|---|---|
| `https://tondelo.app` | Marketing URL in App Store Connect; the app's website link |
| `https://tondelo.app/privacy.html` | Privacy Policy URL in App Store Connect |
| `https://tondelo.app/support.html` | Support URL in App Store Connect |
| `support@tondelo.app` | The app's support address, and the contact on the privacy and support pages |

The English pages stay at the root. Swiss German uses `/de/`, Spanish (Spain) uses `/es/` and Portuguese (Portugal) uses `/pt/`. Keep the same filenames in each folder so the language switcher and app links open the corresponding page.

Each homepage holds its own scoreboard announcements and five walkthrough steps in the `demo-text` JSON block. Keep the `{name}` placeholder for the server in every language. The demo reads the deuce rule names from the dropdown and uses the same scoring logic in every language.

## Keep the release content together

For each change in `florezflow/tondelo`, compare all four languages here with the final app, its `docs/app-store.md` listing and the iPhone and Apple Watch screenshots in `docs/app-store/screenshots`. Update affected home, support and privacy text in the same task. Use demo data. Copy these raw PNGs for `en`, `de`, `es` and `pt`. Match alt text and intrinsic sizes to each capture.

| Release screenshot | Website asset |
|---|---|
| `iphone-plain/<language>/01-scoreboard.png` | `assets/score-<language>.png` |
| `iphone-plain/<language>/02-tournament.png` | `assets/tournament-<language>.png` |
| `iphone-plain/<language>/04-history.png` | `assets/history-<language>.png` |
| `watch/<language>/01-scoreboard.png` | `assets/watch-<language>.png` |
| `watch/<language>/04-quick.png` | `assets/quick-<language>.png` |
| `watch/<language>/06-sets.png` | `assets/sets-<language>.png` |

The generated courtside photo has a blank screen. Position the live board and its fallback image together using `.watch` in `assets/home.css`. Check local links, mobile and desktop layouts, then refresh affected full-page references in `docs/screens` at 390 and 1280 pixels wide with reduced motion enabled.

## Hosting

For GitHub Pages, select Deploy from a branch, main, /(root). The custom 404 pages use a base URL so links resolve from nested missing paths. The site is served at https://tondelo.app (the `CNAME` file); the 404 base URLs and Open Graph image URLs point there. The .app domain requires HTTPS.

DNS and mail are managed in Marco's florezflow repository: see `DNS.md`.
