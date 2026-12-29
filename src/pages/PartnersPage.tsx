import Blocks from '../components/Blocks'
import PartnerStrip from '../components/PartnerStrip'
import { LinkPills } from '../components/links'
import { CardGrid, Container, PageHero, SectionHeading } from '../components/ui'
import { useContent } from '../lib/content'

export default function PartnersPage() {
  const { partners, supporters, site } = useContent()
  const page = site.partners
  return (
    <>
      <PageHero title={page.title} lead={page.lead} />

      {/* Intro — how the foundation thinks about partnerships + its value pillars. */}
      <section className="bg-white">
        <Container className="py-16">
          <Blocks blocks={page.body} className="mx-auto max-w-3xl text-center" />
          {page.pillarsTitle && (
            <div className="mt-12">
              <SectionHeading center>{page.pillarsTitle}</SectionHeading>
              <CardGrid
                cards={page.pillars}
                mark={<span className="mb-2 block h-1.5 w-10 rounded bg-coral" />}
                className="gap-2"
              />
            </div>
          )}
        </Container>
      </section>

      {/* Partner communities. */}
      {partners.length > 0 && (
        <section className="bg-mint">
          <Container className="space-y-10 py-16">
            {partners.map((p) => (
              <article
                key={p.id}
                className={
                  'grid items-start gap-8 rounded-3xl border border-aqua/40 bg-white p-8 ' +
                  (p.image ? 'lg:grid-cols-[minmax(0,260px)_1fr]' : '')
                }
              >
                {p.image && (
                  <div className="mx-auto flex h-40 w-full max-w-xs items-center justify-center rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
                    <img src={p.image} alt={p.name} className="max-h-full max-w-full object-contain" />
                  </div>
                )}
                <div>
                  <h2 className="font-display text-2xl font-bold text-ink">{p.name}</h2>
                  <span className="mt-3 block h-1 w-16 rounded bg-aqua" />
                  <Blocks blocks={p.body} className="mt-5" />
                  <LinkPills links={p.links} className="mt-6" />
                </div>
              </article>
            ))}
          </Container>
        </section>
      )}

      {/* Supporters / funders. */}
      {page.supportersTitle && supporters.length > 0 && (
        <section className="bg-white">
          <Container className="py-16">
            <SectionHeading center>{page.supportersTitle}</SectionHeading>
            {page.supportersText && (
              <p className="mx-auto mt-6 max-w-2xl whitespace-pre-line text-center leading-relaxed text-ink/80">
                {page.supportersText}
              </p>
            )}
            <div className="mt-10">
              <PartnerStrip />
            </div>
          </Container>
        </section>
      )}
    </>
  )
}
