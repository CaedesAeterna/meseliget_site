// The colours chosen in the CMS (site.theme in the content).
//
// Tailwind emits every `@theme` token of src/index.css as a CSS variable on :root,
// and its utilities use those variables. Setting them on the <html> element
// therefore recolours the whole site at once. A colour that is not set leaves the
// values of index.css in force.

export type Theme = {
  background?: string // #rrggbb, or empty for the built-in colour
  accent?: string
  warm?: string
}

const STORAGE_KEY = 'meseliget:theme' // also read by index.html

function channels(hex: string): number[] {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
}

function toHex(rgb: number[]): string {
  return '#' + rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')
}

const darker = (hex: string, by: number) => toHex(channels(hex).map((c) => c * (1 - by)))
const lighter = (hex: string, by: number) => toHex(channels(hex).map((c) => c + (255 - c) * by))

// Contrast against white as WCAG defines it.
function contrastOnWhite(hex: string): number {
  const [r, g, b] = channels(hex).map((c) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05)
}

// The colour itself, or as much darker as it takes to stand out from white.
function readable(hex: string, contrast: number): string {
  let by = 0
  while (contrastOnWhite(darker(hex, by)) < contrast) by += 0.02
  return darker(hex, by)
}

// Which tokens each chosen colour stands for, and how the shades are made. The
// numbers reproduce the distances between the built-in colours.
const TOKENS: Record<keyof Theme, Record<string, (hex: string) => string>> = {
  background: { mint: (c) => c, 'mint-soft': (c) => lighter(c, 0.45) },
  accent: {
    aqua: (c) => c,
    'aqua-dark': (c) => darker(c, 0.1),
    brand: (c) => readable(c, 2.8),
    'brand-dark': (c) => readable(c, 4.1),
    footer: (c) => readable(c, 9.5),
  },
  warm: { coral: (c) => c, 'coral-dark': (c) => darker(c, 0.13) },
}

function themeCss(theme: Theme): string {
  return (Object.keys(TOKENS) as (keyof Theme)[])
    .flatMap((part) => {
      const chosen = theme[part] ?? ''
      if (!/^#[0-9a-f]{6}$/i.test(chosen)) return []
      return Object.entries(TOKENS[part]).map(([token, shade]) => `--color-${token}: ${shade(chosen)}`)
    })
    .join('; ')
}

let previewing = false

export function applyTheme(theme: Theme): void {
  if (previewing) return
  const css = themeCss(theme)
  document.documentElement.style.cssText = css
  try {
    // For the next visit: index.html paints these before anything has loaded.
    localStorage.setItem(STORAGE_KEY, css)
  } catch {
    // Storage is blocked: the colours just arrive a moment later.
  }
}

declare global {
  interface Window {
    previewTheme?: (theme: Theme) => void
  }
}

// The CMS shows the site in a frame while colours are being chosen, and calls this
// with the ones not saved yet.
window.previewTheme = (theme) => {
  previewing = true
  document.documentElement.style.cssText = themeCss(theme)
}
