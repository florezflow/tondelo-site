# DNS for tondelo.app

The domain is registered at Hostinger. GitHub Pages serves this repo at `tondelo.app` (see `CNAME`).

## 1. Point the domain at GitHub Pages

In Hostinger → Domains → tondelo.app → DNS / Nameservers:

1. Delete the parking records (the `A` record for `@` pointing to Hostinger, and any `CNAME` for `www`).
2. Add:

| Type | Name | Value | TTL |
|---|---|---|---|
| A | @ | 185.199.108.153 | default |
| A | @ | 185.199.109.153 | default |
| A | @ | 185.199.110.153 | default |
| A | @ | 185.199.111.153 | default |
| AAAA | @ | 2606:50c0:8000::153 | default |
| AAAA | @ | 2606:50c0:8001::153 | default |
| AAAA | @ | 2606:50c0:8002::153 | default |
| AAAA | @ | 2606:50c0:8003::153 | default |
| CNAME | www | florezflow.github.io | default |

## 2. Turn on HTTPS

After the records are live (check with `dig +short tondelo.app`), GitHub issues a certificate, usually within an hour. Then: repo Settings → Pages → tick **Enforce HTTPS**. Every `.app` domain only works over HTTPS.

## 3. Optional: verify the domain with GitHub

GitHub account Settings → Pages → Add a domain → `tondelo.app`. GitHub shows a `TXT` record (`_github-pages-challenge-florezflow`); add it in Hostinger. This stops anyone else's repo from claiming the domain.

## 4. Support email

`support@tondelo.app` is used in the app and on this site. In Hostinger → Emails, create a forwarder from `support@tondelo.app` to a private address (never a work address). Until then, mail to it bounces.
