import { Link } from 'react-router-dom'
import { Container, PageHero } from '../components/ui'
import { TEAM } from '../data/team'

// Roster with photos; each card links to the member's individual profile.
export default function TeamPage() {
  return (
    <>
      <PageHero
        title="Csapatunk"
        lead="Kiemelkedő szakmai tudással és tapasztalattal rendelkező csapat: pedagógusok, személyközpontú trénerek, ADHD szülő- és gyermekmentorok, mediátor."
      />

      <section className="bg-white">
        <Container className="py-16">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {TEAM.map((m) => (
              <Link
                key={m.slug}
                to={`/csapatunk/${m.slug}`}
                className="group flex flex-col overflow-hidden rounded-3xl border border-aqua/40 bg-mint-soft shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
              >
                <div className="aspect-[4/5] overflow-hidden bg-aqua/20">
                  <img
                    src={m.photo}
                    alt={m.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-display text-xl font-semibold text-ink">{m.name}</h3>
                  <p className="mt-1 text-sm text-brand">{m.role}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-coral">
                    Bemutatkozás
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </section>
    </>
  )
}
