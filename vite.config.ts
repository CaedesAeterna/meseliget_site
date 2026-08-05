import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { cpSync, existsSync, readFileSync, statSync } from 'node:fs'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'

// The CMS-owned media tree (hero images, book covers, manifest.json). In dev it
// is served at /media by the middleware below; for the static build it is copied
// into dist/media so GitHub Pages (which has no PHP) still ships the content. On
// the real cPanel host the CMS owns the live media/ next to index.html.
const MEDIA_ROOT = fileURLToPath(new URL('./server/media', import.meta.url))
const MIME: Record<string, string> = {
  '.json': 'application/json',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
}

// Dev-only: serve server/media at /media so the app can fetch the manifest and
// images locally, exactly as it will from the host in production.
function serveMediaDev(): Plugin {
  return {
    name: 'meseliget-serve-media-dev',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url || !req.url.startsWith('/media/')) return next()
        const rel = decodeURIComponent(req.url.slice('/media/'.length).split('?')[0])
        const abs = normalize(join(MEDIA_ROOT, rel))
        if (!abs.startsWith(MEDIA_ROOT)) {
          res.statusCode = 400
          return res.end('bad path')
        }
        try {
          if (!statSync(abs).isFile()) return next()
          res.setHeader('Content-Type', MIME[extname(abs).toLowerCase()] ?? 'application/octet-stream')
          res.end(readFileSync(abs))
        } catch {
          next()
        }
      })
    },
  }
}

// Build-only: copy server/media into dist/media so the static build carries the
// content. On a later cPanel cutover the deploy will exclude media/ (the CMS
// owns the live copy there); on GitHub Pages this baked-in copy is what's served.
function copyMediaToDist(): Plugin {
  return {
    name: 'meseliget-copy-media',
    apply: 'build',
    closeBundle() {
      if (!existsSync(MEDIA_ROOT)) return
      const dest = fileURLToPath(new URL('./dist/media', import.meta.url))
      cpSync(MEDIA_ROOT, dest, { recursive: true })
    },
  }
}

// `base: './'` emits relative asset URLs so the static build runs at any path or
// host with no extra config — the cPanel docroot for meseligetalapitvany.hu, a
// subfolder, GitHub Pages, or straight from the filesystem. Mirrors the ECA site.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), serveMediaDev(), copyMediaToDist()],
})
