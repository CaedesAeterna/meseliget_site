import { Link } from 'react-router-dom'
import { CardMore, Container, EmptyNote, PageHero } from '../components/ui'
import { useContent } from '../lib/content'

// Activity list — each card links to that activity's own detail page, so the
// menu and the page both navigate straight to the given activity (as on the
// original site).
export default function ActivitiesPage() {
  const { activities, site } = useContent()
  return (
    <>
      <PageHero title={site.activities.title} lead={site.activities.lead} />

      <section className="bg-white">
        <Container className="py-16">
          {activities.length === 0 && <EmptyNote>Hamarosan új foglalkozásokkal jelentkezünk.</EmptyNote>}
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {activities.map((a) => (
              <Link
                key={a.id}
                to={`/foglalkozasok/${a.id}`}
                className="group flex flex-col rounded-2xl border border-aqua/40 bg-mint-soft p-8 transition-all hover:-translate-y-1 hover:shadow-md"
              >
                <span className="mb-5 h-1.5 w-12 rounded bg-coral" />
                <h3 className="font-display text-xl font-semibold text-ink">{a.title}</h3>
                <p className="mt-4 flex-1 whitespace-pre-line leading-relaxed text-muted">{a.summary}</p>
                <CardMore className="mt-5" />
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {site.activities.quote && (
        <section className="bg-mint">
          <Container className="py-16 text-center">
            <p className="mx-auto max-w-3xl whitespace-pre-line font-display text-xl font-semibold leading-relaxed text-brand-dark sm:text-2xl">
              {site.activities.quote}
            </p>
          </Container>
        </section>
      )}
    </>
  )
}
