import { Link } from 'react-router-dom'
import { CardMore, Container, EmptyNote, PageHero } from '../components/ui'
import { useContent } from '../lib/content'

// Project list — each card links to the project's detail page.
export default function ProjectsPage() {
  const { projects, site } = useContent()
  return (
    <>
      <PageHero title={site.projects.title} lead={site.projects.lead} />

      <section className="bg-white">
        <Container className="py-16">
          {projects.length === 0 && <EmptyNote>Hamarosan új projektekkel jelentkezünk.</EmptyNote>}
          <div className="grid gap-6 md:grid-cols-2">
            {projects.map((p) => (
              <Link
                key={p.id}
                to={`/projektek/${p.id}`}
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
                <p className="mt-3 flex-1 whitespace-pre-line leading-relaxed text-muted">{p.summary}</p>
                <CardMore />
              </Link>
            ))}
          </div>
        </Container>
      </section>
    </>
  )
}
