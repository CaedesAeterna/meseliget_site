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
store** — that is when a database enters (MySQL is already in the tárhely.hu plan), sitting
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
**Staging is live on GitHub Pages** via `.github/workflows/deploy.yml` (push to `main` → build
→ Pages): <https://caedesaeterna.github.io/meseliget_site/>. This is a static snapshot of the
committed manifest — no PHP/CMS runs there.

**Production cutover to meseligetalapitvany.hu is a later, deliberate step.** The path mirrors
ECA: build → FTPS to the cPanel docroot, with `media/` **excluded** from the sync so the
CMS-owned content is never clobbered, and a one-time CMS setup on the host.
**meseligetalapitvany.hu currently serves the live WordPress site** — do not overwrite the
docroot until the switch is agreed.
