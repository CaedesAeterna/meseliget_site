// Everything the site shows. The CMS (server/cms.php) owns media/manifest.json on
// the host and the site reads it on every visit, so an edit is there on the next
// page load, with no rebuild.
//
// What the manifest does not hold comes from seed/content.json: on a new host, or
// after an update, until someone signs in to the CMS and it copies the rest over.
//
// In dev Vite serves both folders from server/, and the build copies them into
// dist/ (vite.config.ts).
import { createContext, useContext } from 'react'
import type { Theme } from './theme'

// The version of the content this build knows how to show (CMS_CONTENT_VERSION in
// server/cms_lib.php). An older manifest is completed from the seed.
const CONTENT_VERSION = 2

// Long text: a plain string is a paragraph. See text_to_blocks() in cms_lib.php.
export type Block = string | { h: string } | { lead: string } | { sig: string } | { list: string[] }

// In the files `image`, `cover` and `file` are paths; here they are full addresses.
export type Picture = { image: string; alt?: string }
export type Doc = { file: string; label: string; size?: number }
export type SiteLink = { label: string; href?: string } // no href: announced, not there yet
export type Card = { title: string; text: string }

// List items carry only the fields that were filled in.
type Item = { id: string; hidden?: boolean }
type Details = { body?: Block[]; links?: SiteLink[]; files?: Doc[]; gallery?: Picture[] }

export type Project = Item & Details & {
  title: string
  period?: string
  summary?: string
  image?: string
  quote?: string
  note?: string
  // Shown on the home page as well, with its own label, title and text if given.
  featured?: boolean
  badge?: string
  homeTitle?: string
  homeText?: string
}
export type Activity = Item & Details & { title: string; summary?: string; image?: string; note?: string }
export type SiteEvent = Item & Details & { title: string; date: string; place?: string; summary?: string; image?: string }
export type Member = Item & {
  name: string
  role?: string
  credentials?: string
  image?: string
  body?: Block[]
  motto?: string
  links?: SiteLink[]
}
export type Book = Item & { title: string; author?: string; cover: string; blurb?: Block[]; price?: string | null }
export type Partner = Item & { name: string; image?: string; body?: Block[]; links?: SiteLink[] }
export type Supporter = Item & { name: string; image: string; href?: string }

type Intro = { title: string; lead: string }

export type Site = {
  home: {
    whyTitle: string
    whyBody: Block[]
    whyQuote: string
    image: string
    imageAlt: string
    ctaTitle: string
    ctaText: string
    ctaButton: string
    servicesTitle: string
    servicesText: string
    services: Card[]
    communityTitle: string
    communityBody: Block[]
    communityQuote: string
    eventsTitle: string
    partnersTitle: string
  }
  about: Intro & {
    body: Block[]
    image: string
    imageAlt: string
    teamTitle: string
    teamText: string
    teamButton: string
  }
  team: Intro
  activities: Intro & { quote: string }
  projects: Intro
  events: Intro
  books: Intro & { body: Block[] }
  partners: Intro & {
    body: Block[]
    pillarsTitle: string
    pillars: Card[]
    supportersTitle: string
    supportersText: string
  }
  contact: Intro & {
    org: string
    address: string
    email: string
    phone: string
    facebook: string
    youtube: string
    taxId: string
    bank: string
    founded: string
    footerText: string
    documents: Doc[]
  }
  theme: Theme
}

type Lists = {
  projects: Project[]
  activities: Activity[]
  events: SiteEvent[]
  team: Member[]
  books: Book[]
  partners: Partner[]
  supporters: Supporter[]
}
export type Content = Lists & { hero: Picture[]; site: Site }

// What a content file may hold: any part can be missing.
type ContentFile = Partial<Lists> & {
  version?: number
  hero?: Picture[]
  site?: { [Page in keyof Site]?: Partial<Site[Page]> }
}

declare global {
  interface Window {
    // index.html asks for the manifest before this script has even loaded.
    manifestRequest?: Promise<Response>
  }
}

// Turn the file paths in a piece of content into full addresses.
function withAddresses<T>(node: T, folder: string): T {
  if (Array.isArray(node)) return node.map((n) => withAddresses(n, folder)) as T
  if (typeof node !== 'object' || node === null) return node
  return Object.fromEntries(
    Object.entries(node).map(([key, value]) => [
      key,
      ['image', 'cover', 'file'].includes(key) && typeof value === 'string' && value
        ? new URL(`${folder}/${value}`, document.baseURI).href
        : withAddresses(value, folder),
    ]),
  ) as T
}

async function read(folder: string, request: Promise<Response>): Promise<ContentFile> {
  const response = await request
  if (!response.ok) throw new Error(`${response.url}: ${response.status}`)
  return withAddresses((await response.json()) as ContentFile, folder)
}

export async function loadContent(): Promise<Content> {
  const manifest = await read('media', window.manifestRequest ?? fetch('media/manifest.json', { cache: 'no-cache' })).catch(
    (): ContentFile => ({}),
  )
  const seed: ContentFile =
    manifest.version === CONTENT_VERSION ? {} : await read('seed', fetch('seed/content.json', { cache: 'no-cache' }))

  const visible = <L extends keyof Lists>(list: L) =>
    ((manifest[list] ?? seed[list] ?? []) as Item[]).filter((item) => !item.hidden) as Lists[L]
  const page = <P extends keyof Site>(name: P) => ({ ...seed.site?.[name], ...manifest.site?.[name] }) as Site[P]

  return {
    hero: manifest.hero ?? seed.hero ?? [],
    projects: visible('projects'),
    activities: visible('activities'),
    events: visible('events'),
    team: visible('team'),
    books: visible('books'),
    partners: visible('partners'),
    supporters: visible('supporters'),
    site: {
      home: page('home'),
      about: page('about'),
      team: page('team'),
      activities: page('activities'),
      projects: page('projects'),
      events: page('events'),
      books: page('books'),
      partners: page('partners'),
      contact: page('contact'),
      theme: page('theme'),
    },
  }
}

// main.tsx renders the app only once the content is there, so a page can rely on it.
export const ContentContext = createContext<Content | null>(null)

export function useContent(): Content {
  const content = useContext(ContentContext)
  if (!content) throw new Error('useContent() outside <ContentContext>')
  return content
}

// ---------------------------------------------------------------------------
// Dates
// ---------------------------------------------------------------------------

// "2026-05-31" -> "2026. május 31."
export function longDate(date: string): string {
  return new Date(date + 'T12:00').toLocaleDateString('hu-HU', { year: 'numeric', month: 'long', day: 'numeric' })
}

// Upcoming events with the next one first (today still counts), past ones with
// the latest first.
export function splitEvents(events: SiteEvent[]): { upcoming: SiteEvent[]; past: SiteEvent[] } {
  const today = new Date().toLocaleDateString('sv') // yyyy-mm-dd in local time
  const sorted = [...events].sort((a, b) => a.date.localeCompare(b.date))
  return {
    upcoming: sorted.filter((e) => e.date >= today),
    past: sorted.filter((e) => e.date < today).reverse(),
  }
}
