import { Navigate, useParams } from 'react-router-dom'
import Blocks from '../components/Blocks'
import DetailPage from '../components/DetailPage'
import { LinkPills } from '../components/links'
import { longDate, useContent } from '../lib/content'

export default function EventDetailPage() {
  const { id } = useParams()
  const event = useContent().events.find((e) => e.id === id)

  // Unknown event → back to the list.
  if (!event) return <Navigate to="/esemenyek" replace />

  return (
    <DetailPage
      title={event.title}
      lead={event.summary}
      back={{ to: '/esemenyek', label: 'Események' }}
      image={event.image}
      files={event.files}
      gallery={event.gallery}
    >
      <p className="rounded-2xl border border-aqua/40 bg-mint-soft px-5 py-4 font-display font-semibold text-brand-dark">
        {longDate(event.date)}
        {event.place && <span className="block font-body text-sm font-normal text-ink">{event.place}</span>}
      </p>
      <Blocks blocks={event.body} className="mt-6" />
      <LinkPills links={event.links} className="mt-8" />
    </DetailPage>
  )
}
