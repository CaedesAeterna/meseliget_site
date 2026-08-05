import { Link, Navigate, useParams } from 'react-router-dom'
import { Container, PageHero } from '../components/ui'
import { projectBySlug } from '../data/projects'

const YOUTUBE = 'https://www.youtube.com/@meseligetalapitvany421'

export default function ProjectDetailPage() {
  const { slug = '' } = useParams()
  const project = projectBySlug(slug)

  // Unknown project → back to the list.
  if (!project) return <Navigate to="/projektek" replace />

  return (
    <>
      <PageHero title={project.title} lead={project.summary} />

      <section className="bg-white">
        <Container className="py-12 sm:py-16">
          <Link
            to="/projektek"
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:text-brand-dark hover:underline"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M11 18l-6-6 6-6" />
            </svg>
            Projektek
          </Link>

          <div className="mt-8 grid gap-10 lg:grid-cols-3">
            {/* Body */}
            <div className="lg:col-span-2">
              {project.period && (
                <span className="inline-block rounded-full bg-aqua px-3 py-1 text-xs font-semibold text-ink">
                  {project.period}
                </span>
              )}
              {project.quote && (
                <p className="mt-4 font-display text-xl font-semibold text-coral">„{project.quote}”</p>
              )}
              <div className="mt-5 space-y-4 leading-relaxed text-ink/90">
                {project.body.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                {project.href && (
                  <a
                    href={project.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-aqua px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-aqua-dark"
                  >
                    {project.hrefLabel ?? 'Weboldal'}
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </a>
                )}
                {project.video && (
                  <a
                    href={project.video}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-coral px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-coral-dark"
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4">
                      <path d="M23 12s0-3.2-.4-4.7a2.5 2.5 0 0 0-1.8-1.8C19.3 5 12 5 12 5s-7.3 0-8.8.5A2.5 2.5 0 0 0 1.4 7.3C1 8.8 1 12 1 12s0 3.2.4 4.7a2.5 2.5 0 0 0 1.8 1.8C4.7 19 12 19 12 19s7.3 0 8.8-.5a2.5 2.5 0 0 0 1.8-1.8C23 15.2 23 12 23 12zM9.8 15.3V8.7l6.2 3.3-6.2 3.3z" />
                    </svg>
                    Videó
                  </a>
                )}
                {project.youtube && (
                  <a
                    href={YOUTUBE}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-aqua/50 px-5 py-2.5 text-sm font-semibold text-brand transition-colors hover:bg-mint-soft"
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4">
                      <path d="M23 12s0-3.2-.4-4.7a2.5 2.5 0 0 0-1.8-1.8C19.3 5 12 5 12 5s-7.3 0-8.8.5A2.5 2.5 0 0 0 1.4 7.3C1 8.8 1 12 1 12s0 3.2.4 4.7a2.5 2.5 0 0 0 1.8 1.8C4.7 19 12 19 12 19s7.3 0 8.8-.5a2.5 2.5 0 0 0 1.8-1.8C23 15.2 23 12 23 12zM9.8 15.3V8.7l6.2 3.3-6.2 3.3z" />
                    </svg>
                    YouTube-csatorna
                  </a>
                )}
              </div>

              {project.meta && <p className="mt-8 text-sm text-muted">{project.meta}</p>}
            </div>

            {/* Image */}
            {project.image && (
              <div className="lg:col-span-1">
                <div className="overflow-hidden rounded-3xl border border-aqua/40 shadow-sm ring-1 ring-black/5">
                  <img src={project.image} alt={project.title} className="block w-full object-cover" />
                </div>
              </div>
            )}
          </div>
        </Container>
      </section>
    </>
  )
}
