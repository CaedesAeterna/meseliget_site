import { Link } from 'react-router-dom'
import Blocks from '../components/Blocks'
import { Container, PageHero, SectionHeading, pillButton, Arrow } from '../components/ui'
import { useContent } from '../lib/content'

export default function AboutPage() {
  const { about } = useContent().site
  return (
    <>
      <PageHero title={about.title} lead={about.lead} />

      <section className="bg-white">
        <Container className={'grid items-center gap-10 py-16 ' + (about.image ? 'lg:grid-cols-2' : '')}>
          <Blocks blocks={about.body} />
          {about.image && (
            <div className="overflow-hidden rounded-3xl shadow-sm ring-1 ring-black/5">
              <img src={about.image} alt={about.imageAlt} className="block h-full w-full object-cover" />
            </div>
          )}
        </Container>
      </section>

      {about.teamTitle && (
        <section className="bg-mint">
          <Container className="py-16 text-center">
            <SectionHeading center>{about.teamTitle}</SectionHeading>
            <p className="mx-auto mt-6 max-w-2xl whitespace-pre-line leading-relaxed text-ink/80">{about.teamText}</p>
            {about.teamButton && (
              <Link to="/csapatunk" className={pillButton('mt-8')}>
                {about.teamButton}
                <Arrow />
              </Link>
            )}
          </Container>
        </section>
      )}
    </>
  )
}
