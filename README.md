# Meseliget Alapítvány — React site

A React remake of [meseligetalapitvany.hu](https://meseligetalapitvany.hu) (currently a
WordPress "Total" theme site), rebuilt on the **same stack as the ECA project** so it can
eventually replace the WordPress install. Designed to keep the original look — the soft
mint/aqua palette, warm coral hero wordmark, Oswald headings — while being a fast, static,
database-free site. **Book purchasing (könyvvásárlás) is planned** and the Kiadványok page is
already structured for it.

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
├── components/
│   ├── Layout.tsx          # header (logo + aqua-pill nav w/ dropdowns) + deep-teal footer
│   ├── HeroSlider.tsx      # rotating photo-collage banner
│   ├── PartnerStrip.tsx    # supporter logos
│   └── ui.tsx              # Container / PageHero / SectionHeading / pill button
├── pages/                  # HomePage, AboutPage (Rólunk), TeamPage (Csapatunk),
│   │                       # ActivitiesPage (Foglalkozások), ProjectsPage (Projektek),
│   │                       # PublicationsPage (Kiadványok), PartnersPage (Társközösségek),
│   │                       # ContactPage (Kapcsolat)
└── assets/                 # logo/, hero/, content/, books/, partners/ (pulled from the WP site)
```
Nav mirrors the WP menu. The three dropdown parents (Csapatunk / Foglalkozások / Projektek)
point their children at the parent page for now; per-item detail pages/anchors can be added
later without changing the nav structure. Long-form page copy lives in the page components
(monolingual); shared chrome goes through i18n.

## Book purchasing (planned)
`src/pages/PublicationsPage.tsx` is built for it: books are a typed `BOOKS[]` array
(`title/author/cover/blurb/price?`), and **"Megrendelem"** currently opens a pre-filled order
email — a real order path until checkout exists. When commerce is added, swap that link for an
add-to-cart / buy handler and surface `book.price`. The first title is *"Képzeld el! — Tanítás
a képzelet erejével"* (Kieran Egan).

## Content source & fidelity notes
- Text and images were pulled from the live WordPress site (`wp-content/uploads/…`). The hero
  banners already carry the "Meseliget Alapítvány" wordmark baked in (as on the original).
- Team member bios/photos and per-project detail pages are not yet ported — the roster and
  project list are in place; details can be filled in later.
- Contact details (address, email, phone, tax id, bank, Facebook) are the site's real data.

## Deployment (later)
Not wired yet. The intended path mirrors ECA: build → FTPS upload to the cPanel docroot. Note
**meseligetalapitvany.hu currently serves the live WordPress site**, so cutover must be
deliberate — do not overwrite the docroot until the switch is agreed.
