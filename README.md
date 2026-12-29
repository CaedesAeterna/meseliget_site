# Meseliget Alapítvány — React site

A React remake of [meseligetalapitvany.hu](https://meseligetalapitvany.hu) (currently a
WordPress "Total" theme site), rebuilt on the **same stack as the ECA project** so it can
eventually replace the WordPress install. Designed to keep the original look — the soft
mint/aqua palette, warm coral hero wordmark, Oswald headings — while being a fast, mostly
static, **database-free** site. **Everything it says and shows** — projects, activities, events,
team, books, partners, page texts, contact details, colours — is edited in a flat-file PHP CMS
(`server/`, no database — see `server/README-cms.md`); the app fetches its content at runtime,
and what is edited there comes back into this repository by itself. **Book purchasing
(könyvvásárlás) is planned** and the Kiadványok page is already structured for it.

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

Background, main and highlight colour can be changed in the CMS; `src/lib/theme.ts` derives the
lighter and darker shades from them. The values above are what an empty field means.

## Structure
```
src/
├── App.tsx                 # HashRouter + routes
├── main.tsx                # loads the content, then renders the app
├── i18n/                   # i18next; locales/hu.ts holds the fixed labels (menu, footer)
├── lib/
│   ├── content.ts          # types + loading of everything the CMS edits; useContent()
│   └── theme.ts            # colours set in the CMS -> design tokens
├── components/
│   ├── Layout.tsx          # header (logo + aqua-pill nav w/ dropdowns) + deep-teal footer
│   ├── HeroSlider.tsx      # rotating banner
│   ├── DetailPage.tsx      # the page of one project, activity or event
│   ├── Blocks.tsx          # long text: paragraphs, headings, lists, **bold**, [links](…)
│   ├── Gallery.tsx         # thumbnails + large view; links.tsx: buttons, documents
│   ├── PartnerStrip.tsx    # supporter logos; EventCard.tsx, Portrait.tsx
│   └── ui.tsx              # Container / PageHero / SectionHeading / pill button
├── pages/                  # one per route: lists (Projektek, Foglalkozások, Események,
│                           # Csapatunk), their detail pages, HomePage, AboutPage (Rólunk),
│                           # PublicationsPage (Kiadványok), PartnersPage, ContactPage
└── assets/                 # logo/ (bundled at build time)

server/                     # flat-file PHP CMS (PHP 7.4–8.3, no DB) — see README-cms.md
├── cms.php, cms_lib.php, cms_schema.php, cms.js, cms.css
├── seed/                   # the content the site was built with: content.json + pictures
└── media/                  # copy of the live, CMS-owned content (don't edit it here)

scripts/sync_media.py       # brings the live content into server/media/
```
Nav mirrors the WP menu. The dropdowns of Csapatunk / Foglalkozások / Projektek list what is in
the CMS, and *Események* appears once there is an event.

## Editable content (CMS)
Nothing an editor may want to change is in the code: it lives in `media/manifest.json` on the
host and is edited through `server/cms.php` (one admin user, bcrypt-in-config). The app reads it
at runtime (`src/lib/content.ts`), so a project created in the CMS is in the list, in the menu
and has its own page at the next page load, with no rebuild. Anything the manifest does not hold
yet comes from `server/seed/content.json`. What can be edited is described in one table,
`server/cms_schema.php`. Full details, the content model, how to add a field, and the
admin/deploy model are in **`server/README-cms.md`**.

**CMS → repository:** `.github/workflows/sync-content.yml` copies the live content into
`server/media/` and commits it, on a schedule or at once from the Actions tab. So `git pull`
before you push, and change content in the CMS, not in `server/media/`.

In dev, `yarn dev` serves `server/media/` and `server/seed/`; the production build copies them
into `dist/` (see `vite.config.ts`). On GitHub Pages (no PHP) the site is a static snapshot of
the last sync; the CMS runs only on the PHP host.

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
- The first content (`server/seed/`) was pulled from the live WordPress site
  (`wp-content/uploads/…`). The hero banners already carry the "Meseliget Alapítvány" wordmark
  baked in (as on the original).
- Contact details (address, email, phone, tax id, bank, Facebook) are the site's real data.

## Deployment
Two targets, both from `main`:

**1. Staging — GitHub Pages** (`.github/workflows/deploy.yml`, live):
<https://caedesaeterna.github.io/meseliget_site/>. A static snapshot: there is no
PHP there, so the CMS does not run — the site reads the `media/` copy baked into
the build. The content sync starts this deploy whenever it brought something new.

**2. The real host — cPanel over FTPS** (`.github/workflows/deploy-cpanel.yml`),
where the CMS actually runs. It uploads `dist/` plus the CMS (`server/cms*`), and
**deletes the bundled `dist/media` first** so the deploy can never overwrite the
CMS-owned `media/` on the server. That tree is uploaded once by
`.github/workflows/seed-media.yml` (manual run), after which the CMS owns it; the
same workflow restores it from the last sync if the host ever loses it.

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
6. The content sync reads `https://uj.meseligetalapitvany.hu`. For another address
   set the repository variable `SITE_URL` (Settings → Secrets and variables →
   Actions → Variables).

Cutover to `meseligetalapitvany.hu` is a later, deliberate step: point the FTP
account at the main docroot (after backing up the WordPress install), take the live
`media/` folder along, and change `SITE_URL`.
