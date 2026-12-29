import { Link } from 'react-router-dom'
import { longDate, type SiteEvent } from '../lib/content'
import { CardMore } from './ui'

export default function EventCard({ event }: { event: SiteEvent }) {
  return (
    <Link
      to={`/esemenyek/${event.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-aqua/40 bg-mint-soft text-left transition-all hover:-translate-y-1 hover:shadow-md"
    >
      {event.image && <img src={event.image} alt="" loading="lazy" className="aspect-[3/2] w-full object-cover" />}
      <div className="flex flex-1 flex-col p-6">
        <p className="font-display text-sm font-semibold text-coral-dark">{longDate(event.date)}</p>
        <h3 className="mt-1 font-display text-xl font-semibold text-ink">{event.title}</h3>
        {event.place && <p className="mt-1 text-sm text-brand-dark">{event.place}</p>}
        <p className="mt-3 flex-1 whitespace-pre-line leading-relaxed text-muted">{event.summary}</p>
        <CardMore />
      </div>
    </Link>
  )
}
