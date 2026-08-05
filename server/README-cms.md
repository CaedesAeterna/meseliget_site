# Meseliget CMS (flat-file, no database)

A single auth-protected PHP endpoint that manages the site's **editable content**
— the homepage **hero slider** and the **book catalogue** — by editing files on
disk and `media/manifest.json`. There is **no database**: the manifest *is* the
database, and there is **one admin user** whose bcrypt hash lives in a config
file. Ported from the ECA CMS (same auth/CSRF/upload machinery).

The React site fetches `media/manifest.json` at runtime, so content changes made
in the CMS appear on the next page load, **without rebuilding or redeploying** the
app.

```
docroot
├── index.html, assets/…        ← the React app (Vite build output)
├── cms.php                     ← THE CMS (open this in a browser)
├── cms_lib.php                 ← helpers used by cms.php
├── config.sample.php           ← template (real config is created by setup)
└── media/                      ← CMS-owned; NOT part of the app source
    ├── .htaccess               ← blocks script execution here
    ├── manifest.json           ← the content index
    ├── hero/…jpg               ← homepage slider images
    └── books/…png              ← book covers
```

## Requirements
- PHP **7.4 – 8.3** (verified end-to-end on 7.4.33). 7.4 is the floor — the code
  uses arrow functions, `??=` and the array form of `session_set_cookie_params`.
  No database or `mysqli` needed. Set the domain's version in cPanel →
  *MultiPHP Manager*.
- The `fileinfo` extension (on by default) — used to MIME-check uploads.

## Content model (`media/manifest.json`)
```jsonc
{
  "version": 1,
  "updatedAt": "…",
  "hero":  [ { "image": "hero/hero-1.jpg", "alt": "" }, … ],   // slider order = array order
  "books": [ {
    "id": "kepzeld-el",              // slug, stable across edits
    "title": "…", "author": "…",
    "cover": "books/kepzeld-el-cover.png",
    "blurb": [ "paragraph 1", "paragraph 2" ],
    "price": null                     // set a string (e.g. "4 900 Ft") to show it
  } ]
}
```
The schema is intentionally small and **additive** — new editable sections
(news, team, projects) can be added as sibling keys later without disturbing
what exists.

## Using it
- **Főoldali diák (hero)**: upload one or more wide banners (the live ones are
  2050×780), reorder with ↑/↓, set an optional alt text, delete.
- **Kiadványok (könyvek)**: add a book (title, author, cover, blurb, optional
  price), edit any field, replace the cover, reorder, delete. Leave *Price*
  empty to show the "online purchase coming soon" note; set it once the
  könyvvásárlás flow exists.

## The admin user
- Exactly **one** admin (no user table, no registration). Username + **bcrypt
  password hash** live in a config file, ideally **above** the web root
  (`meseliget-cms-config.php`), else `config.php` next to `cms.php`.
- **First visit** to `cms.php` shows a one-time **setup** page — pick a username
  + password (min 8 chars). Setup self-disables once the config exists. If it
  can't write the file it prints it for you to paste.
- Sessions use an HttpOnly + Secure + SameSite cookie; **every mutation is
  CSRF-protected**; uploads are checked by extension **and** sniffed MIME, and
  `media/.htaccess` blocks execution of anything script-like.

## How content is served — two situations
- **GitHub Pages (current staging):** there is no PHP, so the CMS does not run
  there. The build copies `server/media/` into `dist/media/` (see
  `vite.config.ts`), so Pages serves a **static snapshot**. To change content on
  staging, edit `server/media/` (manifest/images) and push — the build ships it.
- **cPanel host (production, later):** `cms.php` runs and **owns the live
  `media/`** next to `index.html`. The app deploy will **exclude `media/`** so it
  never clobbers CMS uploads (this mirrors ECA's `deploy-cpanel.yml` +
  `seed-media.yml` split). Do the one-time setup right after the first upload.

## Local development
`yarn dev` serves `server/media/` at `/media` via a Vite middleware, so the app
fetches the manifest and images locally exactly as it will from the host. To
exercise the PHP side locally on 7.4:
```bash
php -S 127.0.0.1:8099 -t server      # then open http://127.0.0.1:8099/cms.php
# or, pinned to 7.4 without a local PHP:
docker run --rm -p 8099:8099 -v "$PWD":/app -w /app php:7.4-cli-alpine \
  php -S 0.0.0.0:8099 -t server
```

## Future: könyvvásárlás (payments)
Selling books online needs an **order store** — that is the point where a
database enters (MySQL/MariaDB is already included in the tárhely.hu plan). It
will sit **beside** this flat-file CMS, not replace it: the catalogue keeps
living in the manifest for display, while orders + payment state go in the DB,
with a small PHP API and a Hungarian gateway (átutalás / Barion / SimplePay —
to be decided). The book `price` field here is the display hook for that.
