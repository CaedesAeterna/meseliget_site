import { Navigate, useParams } from 'react-router-dom'
import Blocks from '../components/Blocks'
import DetailPage from '../components/DetailPage'
import { LinkPills } from '../components/links'
import { useContent } from '../lib/content'

export default function ProjectDetailPage() {
  const { id } = useParams()
  const project = useContent().projects.find((p) => p.id === id)

  // Unknown project → back to the list.
  if (!project) return <Navigate to="/projektek" replace />

  return (
    <DetailPage
      title={project.title}
      lead={project.summary}
      back={{ to: '/projektek', label: 'Projektek' }}
      image={project.image}
      files={project.files}
      gallery={project.gallery}
    >
      {project.period && (
        <span className="inline-block rounded-full bg-aqua px-3 py-1 text-xs font-semibold text-ink">{project.period}</span>
      )}
      {project.quote && <p className="mt-4 font-display text-xl font-semibold text-coral">„{project.quote}”</p>}
      <Blocks blocks={project.body} className="mt-5" />
      <LinkPills links={project.links} className="mt-8" />
      {project.note && <p className="mt-8 whitespace-pre-line text-sm text-muted">{project.note}</p>}
    </DetailPage>
  )
}
