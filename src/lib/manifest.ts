// Runtime content index. The PHP CMS (server/cms.php) owns media/manifest.json
// on the host; the site fetches it at runtime, so content edited in the CMS
// appears on the next page load with no rebuild or redeploy.
//
// In dev a Vite middleware serves /media from server/media; the production build
// copies server/media into dist/media (see vite.config.ts). On the real host the
// CMS owns the live media/ next to index.html.
import { useEffect, useState } from 'react'

// A homepage hero-slider image. `alt` is optional (the live banners carry the
// wordmark baked in, so they are usually decorative).
export type HeroSlide = {
  image: string // media-relative path, e.g. "hero/hero-1.jpg"
  alt?: string
}

// A catalogue book. `price` is the hook for the future könyvvásárlás: when set
// it is shown; when empty the card shows the "coming soon" note instead.
export type Book = {
  id: string
  title: string
  author: string
  cover: string // media-relative path, e.g. "books/kepzeld-el-cover.png"
  blurb: string[] // one paragraph per entry
  price?: string | null
}

export type Manifest = {
  version: number
  updatedAt: string
  hero: HeroSlide[]
  books: Book[]
}

// Absolute URL for a media-relative path, resolved against the document base so
// it works both in dev (localhost) and in production (served next to index.html,
// even under the HashRouter's "/#/..." URLs and a project subpath like /repo/).
export function mediaUrl(rel: string): string {
  return new URL('media/' + rel.replace(/^\/+/, ''), document.baseURI).href
}

// Fetch the manifest once and cache the promise for the whole session.
let cache: Promise<Manifest> | null = null
export function loadManifest(): Promise<Manifest> {
  if (!cache) {
    cache = fetch(mediaUrl('manifest.json'), { cache: 'no-cache' }).then((r) => {
      if (!r.ok) throw new Error(`manifest ${r.status}`)
      return r.json() as Promise<Manifest>
    })
  }
  return cache
}

// React hook: load the manifest, exposing data + error (null while loading).
export function useManifest(): { data: Manifest | null; error: unknown } {
  const [data, setData] = useState<Manifest | null>(null)
  const [error, setError] = useState<unknown>(null)
  useEffect(() => {
    let alive = true
    loadManifest().then(
      (m) => alive && setData(m),
      (e) => alive && setError(e),
    )
    return () => {
      alive = false
    }
  }, [])
  return { data, error }
}
