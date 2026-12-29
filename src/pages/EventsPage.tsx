import EventCard from '../components/EventCard'
import { Container, EmptyNote, PageHero, SectionHeading } from '../components/ui'
import { splitEvents, useContent } from '../lib/content'

// Upcoming events first, then the past ones, latest at the top.
export default function EventsPage() {
  const { events, site } = useContent()
  const { upcoming, past } = splitEvents(events)
  return (
    <>
      <PageHero title={site.events.title} lead={site.events.lead} />

      <section className="bg-white">
        <Container className="py-16">
          {upcoming.length === 0 && <EmptyNote>Most nincs meghirdetett esemény, hamarosan jelentkezünk.</EmptyNote>}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((e) => (
              <EventCard key={e.id} event={e} />
            ))}
          </div>
        </Container>
      </section>

      {past.length > 0 && (
        <section className="bg-mint">
          <Container className="py-16">
            <SectionHeading>Korábbi események</SectionHeading>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {past.map((e) => (
                <EventCard key={e.id} event={e} />
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  )
}
