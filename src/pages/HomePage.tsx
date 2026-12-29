import { Link } from 'react-router-dom'
import Blocks, { Rich } from '../components/Blocks'
import EventCard from '../components/EventCard'
import HeroSlider from '../components/HeroSlider'
import PartnerStrip from '../components/PartnerStrip'
import { SiteAnchor } from '../components/links'
import { Arrow, CardGrid, Container, SectionHeading, pillButton } from '../components/ui'
import { splitEvents, useContent, type Project } from '../lib/content'

// Simple aqua badge used on the service cards.
function Badge() {
  return (
    <span className="grid h-12 w-12 place-items-center rounded-full bg-aqua/40 text-brand-dark">
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3l2.5 5 5.5.8-4 3.9.9 5.5L12 21l-4.9 2.6.9-5.5-4-3.9 5.5-.8z" />
      </svg>
    </span>
  )
}

// A project put on the home page in the CMS. With several of them the picture
// changes sides.
function FeaturedProject({ project, mirrored }: { project: Project; mirrored: boolean }) {
  const page = `/projektek/${project.id}`
  const badge = project.badge || project.period
  const text = project.homeText || project.summary || project.body?.find((b) => typeof b === 'string')
  const link = project.links?.find((l) => l.href)
  return (
    <article className={'grid items-center gap-10 ' + (project.image ? 'lg:grid-cols-2' : 'text-center')}>
      {project.image && (
        <Link
          to={page}
          className={'order-2 block overflow-hidden rounded-3xl shadow-sm ring-1 ring-black/5 ' + (mirrored ? '' : 'lg:order-1')}
        >
          <img
            src={project.image}
            alt={project.homeTitle || project.title}
            className="block max-h-[85vh] w-full object-cover lg:max-h-[28rem]" // a photo taken upright would fill the page
          />
        </Link>
      )}
      <div className={'order-1 ' + (mirrored ? '' : 'lg:order-2')}>
        {badge && (
          <span className="inline-block rounded-full bg-coral/15 px-4 py-1 font-display text-sm font-semibold uppercase tracking-wide text-coral-dark">
            {badge}
          </span>
        )}
        <div className="mt-3">
          <SectionHeading center={!project.image}>
            <Link to={page}>{project.homeTitle || project.title}</Link>
          </SectionHeading>
        </div>
        {project.quote && <p className="mt-4 font-display text-xl font-semibold text-coral">„{project.quote}”</p>}
        {text && (
          <p className="mt-4 whitespace-pre-line leading-relaxed text-ink/90">
            <Rich text={text} />
          </p>
        )}
        {link?.href ? (
          <SiteAnchor href={link.href} className={pillButton('mt-8')}>
            {link.label}
            <Arrow />
          </SiteAnchor>
        ) : (
          <Link to={page} className={pillButton('mt-8')}>
            Részletek
            <Arrow />
          </Link>
        )}
      </div>
    </article>
  )
}

// A section whose title was cleared in the CMS is left out.
export default function HomePage() {
  const { site, projects, events, supporters } = useContent()
  const home = site.home
  const featured = projects.filter((p) => p.featured)
  const { upcoming } = splitEvents(events)

  return (
    <>
      {/* Hero slider — the wide photo-collage banners. */}
      <HeroSlider />

      {home.eventsTitle && upcoming.length > 0 && (
        <section className="bg-white">
          <Container className="py-16 text-center">
            <SectionHeading center>{home.eventsTitle}</SectionHeading>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {upcoming.slice(0, 3).map((e) => (
                <EventCard key={e.id} event={e} />
              ))}
            </div>
            <Link to="/esemenyek" className={pillButton('mt-10')}>
              Minden esemény
              <Arrow />
            </Link>
          </Container>
        </section>
      )}

      {featured.length > 0 && (
        <section className="bg-mint">
          <Container className="space-y-16 py-16">
            {featured.map((p, i) => (
              <FeaturedProject key={p.id} project={p} mirrored={i % 2 === 1} />
            ))}
          </Container>
        </section>
      )}

      {/* Intro — why choose us. */}
      {home.whyTitle && (
        <section className="bg-white">
          <Container className={'grid items-center gap-10 py-16 ' + (home.image ? 'lg:grid-cols-2' : '')}>
            <div>
              <SectionHeading>{home.whyTitle}</SectionHeading>
              <Blocks blocks={home.whyBody} className="mt-6" />
              {home.whyQuote && <p className="mt-6 font-display text-lg font-semibold text-coral">{home.whyQuote}</p>}
            </div>
            {home.image && (
              <div className="overflow-hidden rounded-3xl shadow-sm ring-1 ring-black/5">
                <img src={home.image} alt={home.imageAlt} className="block h-full w-full object-cover" />
              </div>
            )}
          </Container>
        </section>
      )}

      {/* Choices + CTA. */}
      {home.ctaTitle && (
        <section className="bg-mint">
          <Container className="py-16 text-center">
            <SectionHeading center>{home.ctaTitle}</SectionHeading>
            <p className="mx-auto mt-6 max-w-2xl whitespace-pre-line text-lg leading-relaxed text-ink/80">{home.ctaText}</p>
            {home.ctaButton && (
              <Link to="/kapcsolat" className={pillButton('mt-8')}>
                {home.ctaButton}
                <Arrow />
              </Link>
            )}
          </Container>
        </section>
      )}

      {/* Services. */}
      {home.servicesTitle && (
        <section className="bg-white">
          <Container className="py-16">
            <SectionHeading center>{home.servicesTitle}</SectionHeading>
            {home.servicesText && (
              <p className="mx-auto mt-6 max-w-2xl whitespace-pre-line text-center text-lg leading-relaxed text-ink/80">
                {home.servicesText}
              </p>
            )}
            <CardGrid cards={home.services} mark={<Badge />} className="gap-4 transition-transform hover:-translate-y-1" />
          </Container>
        </section>
      )}

      {/* Person-centered philosophy. */}
      {home.communityTitle && (
        <section className="bg-mint">
          <Container className="py-16 text-center">
            <SectionHeading center>{home.communityTitle}</SectionHeading>
            <Blocks blocks={home.communityBody} className="mx-auto mt-6 max-w-3xl" />
            {home.communityQuote && (
              <p className="mx-auto mt-8 max-w-3xl whitespace-pre-line font-display text-xl font-semibold leading-relaxed text-brand-dark sm:text-2xl">
                {home.communityQuote}
              </p>
            )}
          </Container>
        </section>
      )}

      {/* Supporters. */}
      {home.partnersTitle && supporters.length > 0 && (
        <section className="bg-white">
          <Container className="py-16">
            <SectionHeading center>{home.partnersTitle}</SectionHeading>
            <div className="mt-10">
              <PartnerStrip />
            </div>
          </Container>
        </section>
      )}
    </>
  )
}
