import type { ReactNode } from 'react'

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
        {lead && <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted">{lead}</p>}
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

export function Arrow() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}
