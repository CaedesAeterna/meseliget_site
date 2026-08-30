# Meseliget Alapítvány — React site

A React remake of [meseligetalapitvany.hu](https://meseligetalapitvany.hu) (currently a
WordPress "Total" theme site), rebuilt on the **same stack as the ECA project** so it can
eventually replace the WordPress install. Designed to keep the original look — the soft
mint/aqua palette, warm coral hero wordmark, Oswald headings — while being a fast, mostly
static, **database-free** site. The homepage **hero slider** and the **book catalogue** are
editable through a tiny flat-file PHP CMS (`server/`, no database — see `server/README-cms.md`);
the app fetches its content at runtime. **Book purchasing (könyvvásárlás) is planned** and the
Kiadványok page is already structured for it.

## Stack (identical to ECA_project)
- **Vite 8 + React 19 + TypeScript**, built to a static `dist/`.
- **Tailwind 4** via `@tailwindcss/vite` — design tokens in `src/index.css` (`@theme`), no
  config file.
- **react-router-dom 7 HashRouter** + `base: './'` → the build runs at any path/host with no
  server rewrites.
- **i18next / react-i18next** — currently Hungarian-only (`src/i18n/locales/hu.ts`), wired so a
  second language is a drop-in later.
- **Yarn 4** (Corepack), `nodeLinker: node-modules`.

## Run
```bash
yarn dev       # dev server
yarn build     # tsc -b && vite build  ->  dist/
yarn preview   # serve the built dist/
```

## Design tokens (matches the live site)
Decoded from the WordPress Customizer CSS:
- **Page background `#d6fcf1`** (mint), accent **`#a2e2e5`** (aqua) — buttons, nav pills, borders.
- Warm **coral `#e0764f`** for the hero wordmark / primary CTAs; **gold `#b9863c`** from the logo.
- Fonts: **Oswald** (headings, `font-display`) + **Open Sans** (body, `font-body`), via Google Fonts.

## Structure
```
src/
├── App.tsx                 # HashRouter + routes
├── i18n/                   # i18next; locales/hu.ts holds nav/footer/contact
├── lib/manifest.ts         # fetch + types for the CMS manifest (hero + books)
├── components/
│   ├── Layout.tsx          # header (logo + aqua-pill nav w/ dropdowns) + deep-teal footer
│   ├── HeroSlider.tsx      # rotating banner — slides come from the CMS manifest
│   ├── PartnerStrip.tsx    # supporter logos
│   └── ui.tsx              # Container / PageHero / SectionHeading / pill button
├── pages/                  # HomePage, AboutPage (Rólunk), TeamPage (Csapatunk),
│   │                       # ActivitiesPage (Foglalkozások), ProjectsPage (Projektek),
│   │                       # PublicationsPage (Kiadványok) — books from the manifest,
│   │                       # PartnersPage (Társközösségek), ContactPage (Kapcsolat)
└── assets/                 # logo/, content/, partners/ (bundled at build time)

server/                     # flat-file PHP CMS (PHP 7.4–8.3, no DB) — see README-cms.md
├── cms.php, cms_lib.php    # the auth-protected admin endpoint + helpers
└── media/                  # CMS-owned content: manifest.json + hero/ + books/
```
Nav mirrors the WP menu. The three dropdown parents (Csapatunk / Foglalkozások / Projektek)
point their children at the parent page for now; per-item detail pages/anchors can be added
later without changing the nav structure. Long-form page copy lives in the page components
(monolingual); shared chrome goes through i18n.

## Editable content (CMS)
The **hero slides** and the **book catalogue** are not hard-coded — they live in
`server/media/manifest.json` and are edited through `server/cms.php`, a single-file,
database-free PHP CMS (one admin user, bcrypt-in-config). The app loads the manifest at
runtime via `src/lib/manifest.ts`, so edits appear on the next page load with no rebuild.
Full details, the schema, and the admin/deploy model are in **`server/README-cms.md`**.

In dev, `yarn dev` serves `server/media/` at `/media`; the production build copies it into
`dist/media/` (see `vite.config.ts`). On GitHub Pages (no PHP) the site is a static snapshot
of that manifest; the live CMS runs only once deployed to the PHP host.

## Book purchasing (planned)
The Kiadványok page renders books from the manifest, and **"Megrendelem"** currently opens a
pre-filled order email — a real order path until checkout exists. Each book carries an optional
`price` (shown when set, otherwise a "coming soon" note). Online purchase needs an **order
store** — the flat-file CMS itself needs **no database at all**, so MySQL (already included in
the tárhely.hu plan) enters only for orders and payment state, sitting
beside the flat-file CMS with a small PHP API + a Hungarian gateway (átutalás / Barion /
SimplePay — to be decided). The first title is *"Képzeld el! — Tanítás a képzelet erejével"*
(Kieran Egan).

## Content source & fidelity notes
- Text and images were pulled from the live WordPress site (`wp-content/uploads/…`). The hero
  banners already carry the "Meseliget Alapítvány" wordmark baked in (as on the original).
- Team member bios/photos and per-project detail pages are not yet ported — the roster and
  project list are in place; details can be filled in later.
- Contact details (address, email, phone, tax id, bank, Facebook) are the site's real data.

## Deployment
Two targets, both from `main`:

**1. Staging — GitHub Pages** (`.github/workflows/deploy.yml`, live):
<https://caedesaeterna.github.io/meseliget_site/>. A static snapshot: there is no
PHP there, so the CMS does not run — the site reads the `media/` copy baked into
the build.

**2. The real host — cPanel over FTPS** (`.github/workflows/deploy-cpanel.yml`),
where the CMS actually runs. It uploads `dist/` plus `cms.php`/`cms_lib.php`, and
**deletes the bundled `dist/media` first** so the deploy can never overwrite the
CMS-owned `media/` on the server. That tree is uploaded once by
`.github/workflows/seed-media.yml` (manual run), after which the CMS owns it.

Order of operations for going live:
1. cPanel: create the **subdomain** (e.g. `uj.meseligetalapitvany.hu`) — the live
   WordPress on the main domain stays untouched.
2. cPanel: create an **FTP account jailed to that subdomain's docroot**, and set
   the domain to **PHP 7.4–8.3** (MultiPHP Manager).
3. Repo → Settings → Secrets: `FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD`.
   Add these **before** pushing the workflow, or its first run fails.
4. Push to `main` → the app + CMS deploy. Then run **Seed CMS media** once.
5. Open `https://<subdomain>/cms.php` and create the admin account (the setup
   page self-disables afterwards).

Cutover to `meseligetalapitvany.hu` is a later, deliberate step: point the FTP
account at the main docroot (after backing up the WordPress install).
