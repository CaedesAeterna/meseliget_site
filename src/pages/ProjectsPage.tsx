import { Link } from 'react-router-dom'
import { Container, PageHero } from '../components/ui'
import { PROJECTS } from '../data/projects'

// Project list — each card links to the project's detail page.
export default function ProjectsPage() {
  return (
    <>
      <PageHero title="Projektek" lead="Programjaink és projektjeink a gyerekek, szülők és pedagógusok támogatásáért." />

      <section className="bg-white">
        <Container className="py-16">
          <div className="grid gap-6 md:grid-cols-2">
            {PROJECTS.map((p) => (
              <Link
                key={p.slug}
                to={`/projektek/${p.slug}`}
                className="group flex flex-col rounded-2xl border border-aqua/40 bg-mint-soft p-7 transition-all hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-xl font-semibold text-ink">{p.title}</h3>
                  {p.period && (
                    <span className="shrink-0 rounded-full bg-aqua px-3 py-1 text-xs font-semibold text-ink">
                      {p.period}
                    </span>
                  )}
                </div>
                <p className="mt-3 flex-1 leading-relaxed text-muted">{p.summary}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-coral">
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
    </>
  )
}
