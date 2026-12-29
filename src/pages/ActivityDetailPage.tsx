import { Navigate, useParams } from 'react-router-dom'
import Blocks from '../components/Blocks'
import DetailPage from '../components/DetailPage'
import { LinkPills } from '../components/links'
import { useContent } from '../lib/content'

export default function ActivityDetailPage() {
  const { id } = useParams()
  const activity = useContent().activities.find((a) => a.id === id)

  // Unknown activity → back to the list.
  if (!activity) return <Navigate to="/foglalkozasok" replace />

  return (
    <DetailPage
      title={activity.title}
      lead={activity.summary}
      back={{ to: '/foglalkozasok', label: 'Foglalkozások' }}
      image={activity.image}
      files={activity.files}
      gallery={activity.gallery}
    >
      <Blocks blocks={activity.body} />
      {activity.note && (
        <p className="mt-6 whitespace-pre-line rounded-2xl border border-aqua/40 bg-mint-soft px-5 py-4 font-display font-semibold text-brand-dark">
          {activity.note}
        </p>
      )}
      <LinkPills links={activity.links} className="mt-8" />
    </DetailPage>
  )
}
