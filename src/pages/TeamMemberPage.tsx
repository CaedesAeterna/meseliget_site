import { Link, Navigate, useParams } from 'react-router-dom'
import { Container } from '../components/ui'
import { memberBySlug } from '../data/team'

export default function TeamMemberPage() {
  const { slug = '' } = useParams()
  const member = memberBySlug(slug)

  // Unknown member → back to the roster.
  if (!member) return <Navigate to="/csapatunk" replace />

  return (
    <section className="bg-white">
      <Container className="py-12 sm:py-16">
        <Link
          to="/csapatunk"
          className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:text-brand-dark hover:underline"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M11 18l-6-6 6-6" />
          </svg>
          Csapatunk
        </Link>

        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,340px)_1fr]">
          {/* Photo + name card */}
          <div>
            <div className="overflow-hidden rounded-3xl border border-aqua/40 shadow-sm ring-1 ring-black/5">
              <img src={member.photo} alt={member.name} className="block aspect-[4/5] w-full object-cover" />
            </div>
            <h1 className="mt-6 font-display text-3xl font-bold text-ink">{member.name}</h1>
            <p className="mt-2 font-display text-lg font-semibold text-coral">{member.role}</p>
            {member.credentials && <p className="mt-2 text-sm text-muted">{member.credentials}</p>}
          </div>

          {/* Bio */}
          <div>
            <span className="block h-1 w-16 rounded bg-aqua" />
            <div className="mt-6 space-y-4 leading-relaxed text-ink/90">
              {member.bio.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            {member.motto && (
              <blockquote className="mt-8 border-l-4 border-coral bg-mint-soft px-6 py-4 font-display text-lg italic text-ink">
                „{member.motto}”
              </blockquote>
            )}

            {member.videos && member.videos.length > 0 && (
              <div className="mt-10">
                <h2 className="font-display text-lg font-semibold text-ink">Szakmai anyagok</h2>
                <span className="mt-2 block h-1 w-12 rounded bg-coral" />
                <ul className="mt-4 space-y-2">
                  {member.videos.map((v) => (
                    <li key={v.label}>
                      {v.href ? (
                        <a
                          href={v.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 font-medium text-brand hover:text-brand-dark hover:underline"
                        >
                          <YtIcon />
                          {v.label}
                        </a>
                      ) : (
                        <span className="inline-flex items-center gap-2 text-muted">
                          <YtIcon />
                          {v.label}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  )
}

function YtIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4 text-coral">
      <path d="M23 12s0-3.2-.4-4.7a2.5 2.5 0 0 0-1.8-1.8C19.3 5 12 5 12 5s-7.3 0-8.8.5A2.5 2.5 0 0 0 1.4 7.3C1 8.8 1 12 1 12s0 3.2.4 4.7a2.5 2.5 0 0 0 1.8 1.8C4.7 19 12 19 12 19s7.3 0 8.8-.5a2.5 2.5 0 0 0 1.8-1.8C23 15.2 23 12 23 12zM9.8 15.3V8.7l6.2 3.3-6.2 3.3z" />
    </svg>
  )
}
