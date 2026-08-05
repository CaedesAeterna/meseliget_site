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
          </div>
        </div>
      </Container>
    </section>
  )
}
