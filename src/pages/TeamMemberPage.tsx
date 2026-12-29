import { Navigate, useParams } from 'react-router-dom'
import Blocks from '../components/Blocks'
import Portrait from '../components/Portrait'
import { LinkList } from '../components/links'
import { BackLink, Container } from '../components/ui'
import { useContent } from '../lib/content'

export default function TeamMemberPage() {
  const { id } = useParams()
  const member = useContent().team.find((m) => m.id === id)

  // Unknown member → back to the roster.
  if (!member) return <Navigate to="/csapatunk" replace />

  return (
    <section className="bg-white">
      <Container className="py-12 sm:py-16">
        <BackLink to="/csapatunk">Csapatunk</BackLink>

        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,340px)_1fr]">
          {/* Photo + name card */}
          <div>
            <div className="aspect-[4/5] overflow-hidden rounded-3xl border border-aqua/40 bg-aqua/20 shadow-sm ring-1 ring-black/5">
              <Portrait member={member} />
            </div>
            <h1 className="mt-6 font-display text-3xl font-bold text-ink">{member.name}</h1>
            {member.role && <p className="mt-2 font-display text-lg font-semibold text-coral">{member.role}</p>}
            {member.credentials && <p className="mt-2 text-sm text-muted">{member.credentials}</p>}
          </div>

          {/* Bio */}
          <div>
            <span className="block h-1 w-16 rounded bg-aqua" />
            <Blocks blocks={member.body} className="mt-6" />
            {member.motto && (
              <blockquote className="mt-8 whitespace-pre-line border-l-4 border-coral bg-mint-soft px-6 py-4 font-display text-lg italic text-ink">
                „{member.motto}”
              </blockquote>
            )}

            {member.links && member.links.length > 0 && (
              <div className="mt-10">
                <h2 className="font-display text-lg font-semibold text-ink">Szakmai anyagok</h2>
                <span className="mb-4 mt-2 block h-1 w-12 rounded bg-coral" />
                <LinkList links={member.links} />
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  )
}
