import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Card } from '../lib/content'

// Centered content column used by every page body.
export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-6xl px-6 ${className}`}>{children}</div>
}

// A page's top band — Oswald title with a short coral underline, on white over
// the mint page background. Optional lead paragraph beneath.
export function PageHero({ title, lead }: { title: string; lead?: string }) {
  return (
    <section className="border-b border-aqua/30 bg-white">
      <Container className="py-14 text-center sm:py-16">
        <h1 className="font-display text-4xl font-bold uppercase tracking-tight text-ink sm:text-5xl">
          {title}
        </h1>
        <span className="mx-auto mt-4 block h-1 w-20 rounded bg-coral" />
        {lead && <p className="mx-auto mt-6 max-w-2xl whitespace-pre-line text-lg leading-relaxed text-muted">{lead}</p>}
      </Container>
    </section>
  )
}

// Section heading inside a page body, with an aqua underline.
export function SectionHeading({ children, center = false }: { children: ReactNode; center?: boolean }) {
  return (
    <h2
      className={
        'font-display text-2xl font-bold uppercase tracking-tight text-ink sm:text-3xl ' +
        (center ? 'text-center' : '')
      }
    >
      {children}
      <span className={'mt-3 block h-1 w-16 rounded bg-aqua ' + (center ? 'mx-auto' : '')} />
    </h2>
  )
}

// Primary pill button styled as an aqua pill (the site's accent). `as` picks the
// element: a react-router <Link> is passed in by callers that need routing.
export function pillButton(extra = '') {
  return (
    'inline-flex items-center gap-2 rounded-full bg-aqua px-6 py-3 font-display text-base font-semibold ' +
    'text-ink shadow-sm transition-all hover:-translate-y-0.5 hover:bg-aqua-dark ' +
    extra
  )
}

export function Arrow({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

// "← Projektek" above an item, back to its list.
export function BackLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:text-brand-dark hover:underline"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 12H5M11 18l-6-6 6-6" />
      </svg>
      {children}
    </Link>
  )
}

// The "Részletek →" line at the bottom of a clickable card (a `group`).
export function CardMore({ children = 'Részletek', className = 'mt-4' }: { children?: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 text-sm font-semibold text-coral ${className}`}>
      {children}
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </span>
  )
}

// A row of title + text cards; `mark` is the decoration above each title.
export function CardGrid({ cards, mark, className = '' }: { cards: Card[]; mark: ReactNode; className?: string }) {
  return (
    <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((c, i) => (
        <div key={i} className={`flex flex-col rounded-2xl border border-aqua/40 bg-mint-soft p-6 ${className}`}>
          {mark}
          <h3 className="font-display text-lg font-semibold text-ink">{c.title}</h3>
          <p className="text-sm leading-relaxed text-muted">{c.text}</p>
        </div>
      ))}
    </div>
  )
}

// What a list page says while its list is empty.
export function EmptyNote({ children }: { children: ReactNode }) {
  return <p className="text-center text-muted">{children}</p>
}
