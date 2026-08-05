import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// `base: './'` emits relative asset URLs so the static build runs at any path or
// host with no extra config — the cPanel docroot for meseligetalapitvany.hu, a
// subfolder, GitHub Pages, or straight from the filesystem. Mirrors the ECA site.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
