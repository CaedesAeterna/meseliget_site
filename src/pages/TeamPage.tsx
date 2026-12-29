import { Link } from 'react-router-dom'
import Portrait from '../components/Portrait'
import { CardMore, Container, EmptyNote, PageHero } from '../components/ui'
import { useContent } from '../lib/content'

// Roster with photos; each card links to the member's individual profile.
export default function TeamPage() {
  const { team, site } = useContent()
  return (
    <>
      <PageHero title={site.team.title} lead={site.team.lead} />

      <section className="bg-white">
        <Container className="py-16">
          {team.length === 0 && <EmptyNote>Hamarosan bemutatjuk a csapatunkat.</EmptyNote>}
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {team.map((m) => (
              <Link
                key={m.id}
                to={`/csapatunk/${m.id}`}
                className="group flex flex-col overflow-hidden rounded-3xl border border-aqua/40 bg-mint-soft shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
              >
                <div className="aspect-[4/5] overflow-hidden bg-aqua/20">
                  <Portrait member={m} className="transition-transform duration-500 group-hover:scale-105" />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-display text-xl font-semibold text-ink">{m.name}</h3>
                  {m.role && <p className="mt-1 text-sm text-brand">{m.role}</p>}
                  <CardMore>Bemutatkozás</CardMore>
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </section>
    </>
  )
}
