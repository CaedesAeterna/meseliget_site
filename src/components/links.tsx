import type { ReactNode } from 'react'
import type { Doc, SiteLink } from '../lib/content'
import { Arrow } from './ui'

// The address behind something typed in the CMS; null for anything a visitor
// should not be sent to (such as "javascript:…").
export function linkHref(typed: string): string | null {
  if (/^(https?:\/\/|mailto:|tel:|#\/)/i.test(typed)) return typed
  if (/^[^/?#@:]+@[^/?#@:]+\.[^/?#@:.]+$/.test(typed)) return 'mailto:' + typed
  if (/^[^/?#@:]+\.[^/?#@:.]{2,}([/?#]|$)/.test(typed)) return 'https://' + typed
  return null
}

// Other sites and documents open in a new tab; pages of this site ("#/…"), mail
// and phone links don't.
export function SiteAnchor({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  const outside = /^https?:/i.test(href)
  return (
    <a href={href} className={className} {...(outside && { target: '_blank', rel: 'noopener noreferrer' })}>
      {children}
    </a>
  )
}

function youtubeKind(href: string): 'video' | 'channel' | null {
  const at = /^https?:\/\/(?:(?:www|m)\.)?(youtube\.com|youtu\.be)\/(.*)/i.exec(href)
  if (!at) return null
  return at[1] === 'youtube.com' && /^(@|c\/|channel\/|user\/|$)/.test(at[2]) ? 'channel' : 'video'
}

const PILL = 'inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors '

// A row of buttons: YouTube videos coral, YouTube channels outlined, the rest aqua.
export function LinkPills({ links = [], className = '' }: { links?: SiteLink[]; className?: string }) {
  if (links.length === 0) return null
  return (
    <div className={`flex flex-wrap items-center gap-4 ${className}`}>
      {links.map((l, i) => {
        if (!l.href) {
          return (
            <span key={i} className={PILL + 'border border-dashed border-aqua text-muted'}>
              {l.label} (hamarosan)
            </span>
          )
        }
        const youtube = youtubeKind(l.href)
        const look = {
          video: 'bg-coral text-white hover:bg-coral-dark',
          channel: 'border border-aqua/50 text-brand hover:bg-mint-soft',
          other: 'bg-aqua text-ink hover:bg-aqua-dark',
        }[youtube ?? 'other']
        return (
          <SiteAnchor key={i} href={l.href} className={PILL + look}>
            {youtube && <YouTubeIcon />}
            {l.label}
            {!youtube && <Arrow className="h-4 w-4" />}
          </SiteAnchor>
        )
      })}
    </div>
  )
}

// The same links as a plain list, for a profile page.
export function LinkList({ links }: { links: SiteLink[] }) {
  return (
    <ul className="space-y-2">
      {links.map((l, i) => {
        const icon =
          !l.href || youtubeKind(l.href) ? (
            <YouTubeIcon className="h-4 w-4 text-coral" />
          ) : (
            <Arrow className="h-4 w-4 text-coral" />
          )
        return (
          <li key={i}>
            {l.href ? (
              <SiteAnchor
                href={l.href}
                className="inline-flex items-center gap-2 font-medium text-brand hover:text-brand-dark hover:underline"
              >
                {icon}
                {l.label}
              </SiteAnchor>
            ) : (
              <span className="inline-flex items-center gap-2 text-muted">
                {icon}
                {l.label}
              </span>
            )}
          </li>
        )
      })}
    </ul>
  )
}

function fileSize(bytes: number): string {
  return bytes < 1048576
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1048576).toLocaleString('hu-HU', { maximumFractionDigits: 1 })} MB`
}

// Documents to download, as uploaded in the CMS.
export function Documents({ files = [], className = '' }: { files?: Doc[]; className?: string }) {
  if (files.length === 0) return null
  return (
    <section className={className}>
      <h2 className="font-display text-lg font-semibold text-ink">Letölthető dokumentumok</h2>
      <ul className="mt-4 space-y-2">
        {files.map((f) => (
          <li key={f.file}>
            <a
              href={f.file}
              target="_blank"
              rel="noopener"
              className="flex items-center gap-3 rounded-xl border border-aqua/40 bg-mint-soft px-4 py-3 transition-colors hover:bg-aqua/30"
            >
              <span className="rounded bg-coral px-1.5 py-0.5 text-xs font-bold text-white">PDF</span>
              <span className="font-medium text-ink">{f.label}</span>
              {f.size && <span className="ml-auto shrink-0 text-sm text-muted">{fileSize(f.size)}</span>}
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function YouTubeIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M23 12s0-3.2-.4-4.7a2.5 2.5 0 0 0-1.8-1.8C19.3 5 12 5 12 5s-7.3 0-8.8.5A2.5 2.5 0 0 0 1.4 7.3C1 8.8 1 12 1 12s0 3.2.4 4.7a2.5 2.5 0 0 0 1.8 1.8C4.7 19 12 19 12 19s7.3 0 8.8-.5a2.5 2.5 0 0 0 1.8-1.8C23 15.2 23 12 23 12zM9.8 15.3V8.7l6.2 3.3-6.2 3.3z" />
    </svg>
  )
}

export function FacebookIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M13 22v-8h2.7l.4-3H13V9c0-.9.3-1.5 1.6-1.5H16V4.8c-.3 0-1.2-.1-2.2-.1-2.2 0-3.8 1.4-3.8 3.9V11H7.5v3H10v8z" />
    </svg>
  )
}
