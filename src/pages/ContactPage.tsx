import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Container, PageHero } from '../components/ui'

// Small labelled row with an aqua icon.
function Row({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-aqua/40 text-brand-dark">
        {icon}
      </span>
      <span className="leading-relaxed">{children}</span>
    </li>
  )
}

export default function ContactPage() {
  const { t } = useTranslation()
  const email = t('contact.email')
  const phone = t('contact.phone')
  const phoneHref = t('contact.phoneHref')
  const facebook = t('contact.facebook')
  const youtube = t('contact.youtube')

  return (
    <>
      <PageHero title="Kapcsolat" lead="Vedd fel velünk a kapcsolatot — szívesen segítünk megtalálni a megfelelő programot." />

      <section className="bg-white">
        <Container className="grid gap-10 py-16 lg:grid-cols-2">
          {/* Details */}
          <div>
            <h2 className="font-display text-xl font-semibold text-ink">{t('contact.org')}</h2>
            <span className="mt-3 block h-1 w-16 rounded bg-aqua" />
            <ul className="mt-6 space-y-4 text-ink/90">
              <Row icon={<IconPin />}>{t('contact.address')}</Row>
              <Row icon={<IconMail />}>
                <a href={`mailto:${email}`} className="text-brand hover:underline">{email}</a>
              </Row>
              <Row icon={<IconPhone />}>
                <a href={`tel:${phoneHref}`} className="text-brand hover:underline">{phone}</a>
              </Row>
              <Row icon={<IconFb />}>
                <a href={facebook} target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">
                  facebook.com/meseligetalapitvany
                </a>
              </Row>
              <Row icon={<IconYt />}>
                <a href={youtube} target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">
                  youtube.com/@meseligetalapitvany421
                </a>
              </Row>
            </ul>
          </div>

          {/* Org / legal info */}
          <div className="rounded-3xl border border-aqua/40 bg-mint-soft p-8">
            <h2 className="font-display text-xl font-semibold text-ink">Egyéb infó</h2>
            <span className="mt-3 block h-1 w-16 rounded bg-aqua" />
            <dl className="mt-6 space-y-4 text-sm">
              <div>
                <dt className="font-semibold text-muted">Adószám</dt>
                <dd>{t('contact.taxId')}</dd>
              </div>
              <div>
                <dt className="font-semibold text-muted">Bankszámla</dt>
                <dd>{t('contact.bank')}</dd>
              </div>
              <div>
                <dt className="font-semibold text-muted">Alapítva</dt>
                <dd>{t('contact.founded')}</dd>
              </div>
            </dl>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-aqua px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-aqua-dark"
              >
                <IconFb />
                Facebook
              </a>
              <a
                href={youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-coral px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-coral-dark"
              >
                <IconYt />
                YouTube
              </a>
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
function IconFb() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4">
      <path d="M13 22v-8h2.7l.4-3H13V9c0-.9.3-1.5 1.6-1.5H16V4.8c-.3 0-1.2-.1-2.2-.1-2.2 0-3.8 1.4-3.8 3.9V11H7.5v3H10v8z" />
    </svg>
  )
}
function IconYt() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4">
      <path d="M23 12s0-3.2-.4-4.7a2.5 2.5 0 0 0-1.8-1.8C19.3 5 12 5 12 5s-7.3 0-8.8.5A2.5 2.5 0 0 0 1.4 7.3C1 8.8 1 12 1 12s0 3.2.4 4.7a2.5 2.5 0 0 0 1.8 1.8C4.7 19 12 19 12 19s7.3 0 8.8-.5a2.5 2.5 0 0 0 1.8-1.8C23 15.2 23 12 23 12zM9.8 15.3V8.7l6.2 3.3-6.2 3.3z" />
    </svg>
  )
}
