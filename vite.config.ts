import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { cpSync, existsSync, readFileSync, statSync } from 'node:fs'
import { extname, join, normalize, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

// The site's content, read at runtime (src/lib/content.ts):
//   server/media/  what the CMS saved: manifest.json and the files it names
//   server/seed/   what is shown for anything the manifest does not hold yet
// In dev both are served by the middleware below, and the build copies them into
// dist/, so GitHub Pages (which has no PHP) ships the content too. On the real
// cPanel host the CMS owns the live media/ next to index.html.
const CONTENT_DIRS = ['media', 'seed']
const contentRoot = (dir: string) => fileURLToPath(new URL(`./server/${dir}`, import.meta.url))
const MIME: Record<string, string> = {
  '.json': 'application/json',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
}

// Dev-only: serve the content folders so the app can fetch them locally, exactly
// as it will from the host in production.
function serveContentDev(): Plugin {
  return {
    name: 'meseliget-serve-content-dev',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const dir = CONTENT_DIRS.find((d) => req.url?.startsWith(`/${d}/`))
        if (!dir || !req.url) return next()
        const root = contentRoot(dir)
        const rel = decodeURIComponent(req.url.slice(dir.length + 2).split('?')[0])
        const abs = normalize(join(root, rel))
        if (!abs.startsWith(root + sep)) {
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

// Build-only: copy the content folders into dist/. On GitHub Pages this baked-in
// copy is what's served; the cPanel deploy leaves media/ out (deploy-cpanel.yml),
// because the CMS owns the live one there.
function copyContentToDist(): Plugin {
  return {
    name: 'meseliget-copy-content',
    apply: 'build',
    closeBundle() {
      for (const dir of CONTENT_DIRS) {
        if (!existsSync(contentRoot(dir))) continue
        cpSync(contentRoot(dir), fileURLToPath(new URL(`./dist/${dir}`, import.meta.url)), { recursive: true })
      }
    },
  }
}

// `base: './'` emits relative asset URLs so the static build runs at any path or
// host with no extra config — the cPanel docroot for meseligetalapitvany.hu, a
// subfolder, GitHub Pages, or straight from the filesystem. Mirrors the ECA site.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), serveContentDev(), copyContentToDist()],
})
