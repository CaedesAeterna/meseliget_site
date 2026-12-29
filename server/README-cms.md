# Meseliget CMS (flat-file, no database)

An auth-protected PHP editor for **everything the site says and shows**. It edits
files on disk: `media/manifest.json` holds the content and the pictures and
documents it names lie next to it. There is **no database** and **one admin user**
whose bcrypt hash lives in a config file. The editor itself is in Hungarian.

The React site fetches `media/manifest.json` at runtime, so a change is there on
the next page load, **without rebuilding or redeploying** the app. From the host it
travels back into this repository by itself (see *Back to the repository*).

## What can be edited
| In the menu | What |
| --- | --- |
| Projektek, Foglalkozások, Események | any number of them, each with its own page: texts, main picture, buttons, PDF documents, gallery. New ones appear in the list and the site's menu; a project can also be put on the home page |
| Csapatunk | members with portrait, introduction, motto, professional links |
| Kiadványok | books: cover, blurb, price |
| Társközösségek, Támogatók | partner organisations; supporters' logos |
| Főoldal, Rólunk, Kapcsolat és lábléc | the hero slides and every section's text; contact and bank details, footer documents |
| Színek | background, main and highlight colour, with a live preview |
| Előzmények | the last 50 saves, each of which can be restored |
| Belépési adatok, Súgó | name and password; help for the editor |

Anything can be hidden instead of deleted, lists are ordered with ↑/↓ (events by
their date). Photos are shrunk in the browser before upload, which also removes the
place they were taken at.

## Files
```
above the docroot
├── meseliget-cms-config.php    ← user name + bcrypt hash (created by the setup page)
└── meseliget-cms-history/      ← the last 50 versions and the files taken off the site
docroot
├── index.html, assets/…        ← the React app (Vite build output)
├── cms.php                     ← THE CMS (open this in a browser)
├── cms_schema.php              ← what can be edited: every list, page and field
├── cms_lib.php                 ← sign-in, reading and saving, history, uploads
├── cms.js, cms.css             ← the editor's script and style
├── seed/                       ← the content the site was built with (deployed)
│   ├── content.json
│   └── projects/…, team/…      ← its pictures
└── media/                      ← CMS-owned; NOT touched by a deploy
    ├── .htaccess               ← blocks script execution here
    ├── manifest.json           ← the content
    └── hero/…, books/…, projects/<id>/…, …
```

## Requirements
- PHP **7.4 – 8.3** (tested end-to-end on both). 7.4 is the floor, so no `match`,
  `str_contains()`, `?->` or union types. Set the domain's version in cPanel →
  *MultiPHP Manager*.
- The `fileinfo` extension (on by default) — used to check what an upload really is.
- `upload_max_filesize` / `post_max_size` limit the uploads; the editor says so
  before sending. The CMS's own limits: 15 MB a picture, 25 MB a PDF.

## Content model (`media/manifest.json`)
```jsonc
{
  "version": 2,                       // 2 = holds everything; see "Seed" below
  "updatedAt": "…",
  "hero": [ { "image": "hero/hero-1.jpg", "alt": "" }, … ],
  "projects": [ {
    "id": "erasmus-eca",              // address and folder name; never changes
    "title": "…", "period": "…", "summary": "…",
    "image": "projects/erasmus-eca/erasmus-eca.jpg",
    "body": [ "a paragraph", { "h": "heading" }, { "lead": "…" }, { "list": ["…"] }, { "sig": "…" } ],
    "links": [ { "label": "…", "href": "https://…" } ],
    "files": [ { "file": "projects/…/….pdf", "label": "…", "size": 48213 } ],
    "gallery": [ { "image": "projects/…/….jpg", "alt": "…" } ],
    "featured": true, "hidden": true
  } ],
  "activities": [], "events": [], "team": [], "books": [], "partners": [], "supporters": [],
  "site": { "home": { … }, "about": { … }, "contact": { … }, "theme": { … }, … }
}
```
- The fields are the ones in `cms_schema.php`; their types are in `src/lib/content.ts`.
  An item stores only the fields that were filled in.
- Files are named by the keys **`image`, `cover` and `file`** only. The site, the CMS
  and the sync script all find them that way.
- `**bold**` and `[label](address)` stay in the text; the site renders them. There is
  no HTML anywhere in the content.
- The manifest is public, **hidden items included**: hidden means "not shown", not
  "secret".

## Seed: from the built-in content to the edited one
Whatever the manifest does not hold, the site takes from `seed/content.json`. So a
new host, or a live one after an update, shows complete pages before anyone has
opened the CMS. The first time someone signs in, the CMS copies the missing parts
into the manifest, pictures included; from then on only the manifest counts and
edits to the seed have no effect on that host.

**To make something new editable:**
1. describe it in `cms_schema.php` — the form, the checks and the saving follow;
2. give it its first value in `seed/content.json`;
3. read it on the site (`src/lib/content.ts` for the type, then the page);
4. raise `CMS_CONTENT_VERSION` (`cms_lib.php`) and `CONTENT_VERSION` (`content.ts`)
   together, so that the site looks into the seed until the CMS has copied it over.

## History
Every save is kept as a version above the docroot, and a picture or document that is
removed or replaced moves there too: off the public site at once, but restorable.
After 50 saves the oldest versions go, with the files only they needed. *Előzmények
végleges törlése* drops all of it, for when someone asks for their photo to be gone.

If the folder above the docroot is itself a website, nothing is kept (it would be
public) and removed files are deleted; set `history` in the config file to a private
folder to change that.

## Back to the repository
`.github/workflows/sync-content.yml` makes `server/media/` in this repository a copy
of the live `media/` and commits every change, so the content has a backup and a
history, and GitHub Pages shows it. The work is done by `scripts/sync_media.py`, over
plain HTTPS from the public site: no password, no key on the web host.

**Can the two drift apart?** Only for a while. Every run compares everything anew
(the manifest byte for byte, each file by its size), so it ends with both the same, or
red with nothing changed. What remains:
- **It lags.** GitHub stretches the schedule to every few hours in practice.
  *Actions → Sync content from the CMS → Run workflow* does it at once.
- **It can pause.** GitHub switches the schedule off when nothing at all happens in a
  public repository for 60 days. *Enable workflow* on the same page switches it on
  again, and the next run catches up.
- **GitHub reports a failed run, but not one that never started.** So the first page
  of the CMS says whether the last save has arrived here, and turns red when one has
  been missing for two days.

What follows from it for the work here:
- **Don't edit `server/media/` in the repository.** The host is the original; the
  next sync brings its state back. Use the CMS.
- The sync commits to `main`, so **`git pull` before you push**.
- If the repository's content is *newer* than the host's, the run fails instead of
  undoing it. Either restore the host (`seed-media.yml`) or, if the host is right,
  start the sync by hand with *accept older* ticked.
- **The repository is public.** A picture taken off the site also leaves
  `server/media/`, but stays in the git history.

The other direction exists only for emergencies: `seed-media.yml` uploads
`server/media/` to a new or damaged host, replacing its manifest. It refuses while the
host has content that the repository doesn't, unless *overwrite* is ticked.

## The admin user
- Exactly **one** (no user table, no registration). Name and **bcrypt hash** live in
  a config file, ideally **above** the web root, else `config.php` next to `cms.php`
  (`config.sample.php` shows the format and the options).
- **First visit** to `cms.php` shows a one-time **setup** page (password: min 8
  characters). It disables itself once the config exists. If it can't write the file
  it prints it for you to paste. Do it right after the first upload.
- Changing the name or password (*Belépési adatok*) signs out every other browser.
  Forgotten password: delete the config file on the host and set up again.
- Sessions use an HttpOnly + Secure + SameSite cookie; **every change is
  CSRF-protected**; uploads are checked by their content, get a name made by the CMS,
  and `media/.htaccess` blocks execution of anything script-like. Only addresses that
  are plainly web, e-mail or phone links are accepted.
- Two people editing the same thing: the second one to save is told, and decides.

## Local development
`yarn dev` shows the site with the repository's `server/media/` and `server/seed/`.
To try the CMS, use a built copy; edits stay in `dist/` and vanish with the next build:
```bash
yarn build && cp server/cms* dist/
php -S 127.0.0.1:8099 -t dist        # http://127.0.0.1:8099/cms.php

# or pinned to 7.4, without a local PHP:
docker run --rm -p 127.0.0.1:8099:8099 -v "$PWD":/app -w /app \
  --user "$(id -u):$(id -g)" php:7.4-cli-alpine \
  php -S 0.0.0.0:8099 -t dist
```
The setup page then writes `meseliget-cms-config.php` into the repository's folder;
git ignores it. (No history there, because the folder above `dist/` has an
`index.html`.)

## Future: könyvvásárlás (payments)
Selling books online needs an **order store** — that is the point where a
database enters (MySQL/MariaDB is already included in the tárhely.hu plan). It
will sit **beside** this flat-file CMS, not replace it: the catalogue keeps
living in the manifest for display, while orders + payment state go in the DB,
with a small PHP API and a Hungarian gateway (átutalás / Barion / SimplePay —
to be decided). The book `price` field here is the display hook for that.
