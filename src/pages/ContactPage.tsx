import type { ReactNode } from 'react'
import { FacebookIcon, YouTubeIcon } from '../components/links'
import { Container, PageHero } from '../components/ui'
import { useContent } from '../lib/content'

// Small labelled row with an aqua icon.
function Row({ icon, href, children }: { icon: ReactNode; href?: string; children: ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-aqua/40 text-brand-dark">
        {icon}
      </span>
      <span className="leading-relaxed">
        {href ? (
          <a
            href={href}
            {...(href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}
            className="text-brand hover:underline"
          >
            {children}
          </a>
        ) : (
          children
        )}
      </span>
    </li>
  )
}

// "https://www.facebook.com/x/" -> "facebook.com/x"
const shortUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '')

export default function ContactPage() {
  const { contact } = useContent().site
  const official = [
    ['Adószám', contact.taxId],
    ['Bankszámla', contact.bank],
    ['Alapítva', contact.founded],
  ].filter(([, value]) => value)

  return (
    <>
      <PageHero title={contact.title} lead={contact.lead} />

      <section className="bg-white">
        <Container className="grid gap-10 py-16 lg:grid-cols-2">
          {/* Details */}
          <div>
            <h2 className="font-display text-xl font-semibold text-ink">{contact.org}</h2>
            <span className="mt-3 block h-1 w-16 rounded bg-aqua" />
            <ul className="mt-6 space-y-4 text-ink/90">
              {contact.address && <Row icon={<IconPin />}>{contact.address}</Row>}
              {contact.email && (
                <Row icon={<IconMail />} href={`mailto:${contact.email}`}>
                  {contact.email}
                </Row>
              )}
              {contact.phone && (
                <Row icon={<IconPhone />} href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`}>
                  {contact.phone}
                </Row>
              )}
              {contact.facebook && (
                <Row icon={<FacebookIcon />} href={contact.facebook}>
                  {shortUrl(contact.facebook)}
                </Row>
              )}
              {contact.youtube && (
                <Row icon={<YouTubeIcon />} href={contact.youtube}>
                  {shortUrl(contact.youtube)}
                </Row>
              )}
            </ul>
          </div>

          {/* Org / legal info */}
          <div className="rounded-3xl border border-aqua/40 bg-mint-soft p-8">
            <h2 className="font-display text-xl font-semibold text-ink">Egyéb infó</h2>
            <span className="mt-3 block h-1 w-16 rounded bg-aqua" />
            <dl className="mt-6 space-y-4 text-sm">
              {official.map(([label, value]) => (
                <div key={label}>
                  <dt className="font-semibold text-muted">{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-8 flex flex-wrap gap-3">
              {contact.facebook && (
                <a
                  href={contact.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-aqua px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-aqua-dark"
                >
                  <FacebookIcon />
                  Facebook
                </a>
              )}
              {contact.youtube && (
                <a
                  href={contact.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-coral px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-coral-dark"
                >
                  <YouTubeIcon />
                  YouTube
                </a>
              )}
            </div>
          </div>
        </Container>
      </section>
    </>
  )
}

function IconPin() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10z" />
      <circle cx="12" cy="11" r="2" />
    </svg>
  )
}
function IconMail() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  )
}
function IconPhone() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
    </svg>
  )
}
