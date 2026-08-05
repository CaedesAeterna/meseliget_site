import { Link, Navigate, useParams } from 'react-router-dom'
import { Container, PageHero } from '../components/ui'
import { activityBySlug } from '../data/activities'

export default function ActivityDetailPage() {
  const { slug = '' } = useParams()
  const activity = activityBySlug(slug)

  // Unknown activity → back to the list.
  if (!activity) return <Navigate to="/foglalkozasok" replace />

  return (
    <>
      <PageHero title={activity.title} lead={activity.summary} />

      <section className="bg-white">
        <Container className="py-12 sm:py-16">
          <Link
            to="/foglalkozasok"
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:text-brand-dark hover:underline"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M11 18l-6-6 6-6" />
            </svg>
            Foglalkozások
          </Link>

          <div className="mt-8 grid gap-10 lg:grid-cols-3">
            {/* Body */}
            <div className="lg:col-span-2">
              <div className="space-y-4 leading-relaxed text-ink/90">
                {activity.body.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>

              {activity.meta && (
                <p className="mt-6 rounded-2xl border border-aqua/40 bg-mint-soft px-5 py-4 font-display font-semibold text-brand-dark">
                  {activity.meta}
                </p>
              )}

              {activity.links && activity.links.length > 0 && (
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  {activity.links.map((l) => (
                    <a
                      key={l.href}
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-aqua px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-aqua-dark"
                    >
                      {l.label}
                      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* Image */}
            {activity.image && (
              <div className="lg:col-span-1">
                <div className="overflow-hidden rounded-3xl border border-aqua/40 shadow-sm ring-1 ring-black/5">
                  <img src={activity.image} alt={activity.title} className="block w-full object-cover" />
                </div>
              </div>
            )}
          </div>
        </Container>
      </section>
    </>
  )
}
