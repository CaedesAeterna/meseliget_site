import { Link } from 'react-router-dom'
import { Container, PageHero } from '../components/ui'
import { ACTIVITIES } from '../data/activities'

// Activity list — each card links to that activity's own detail page, so the
// menu and the page both navigate straight to the given activity (as on the
// original site).
export default function ActivitiesPage() {
  return (
    <>
      <PageHero
        title="Foglalkozások"
        lead="A foglalkozások személyközpontúak — projektpedagógia, kooperatív és kreatív módszerek, játékos felfedezés."
      />

      <section className="bg-white">
        <Container className="py-16">
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {ACTIVITIES.map((a) => (
              <Link
                key={a.slug}
                to={`/foglalkozasok/${a.slug}`}
                className="group flex flex-col rounded-2xl border border-aqua/40 bg-mint-soft p-8 transition-all hover:-translate-y-1 hover:shadow-md"
              >
                <span className="mb-5 h-1.5 w-12 rounded bg-coral" />
                <h3 className="font-display text-xl font-semibold text-ink">{a.title}</h3>
                <p className="mt-4 flex-1 leading-relaxed text-muted">{a.summary}</p>
                <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-coral">
                  Részletek
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-mint">
        <Container className="py-16 text-center">
          <p className="mx-auto max-w-3xl font-display text-xl font-semibold leading-relaxed text-brand-dark sm:text-2xl">
            A tanulás lehet élmény, felfedezés, alkotás, együttlét, kreatív kibontakozás —
            és természetesen információszerzés is.
          </p>
        </Container>
      </section>
    </>
  )
}
