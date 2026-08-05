import { Container, PageHero, SectionHeading } from '../components/ui'
import PartnerStrip from '../components/PartnerStrip'
import rogersLogo from '../assets/partners/rogers.png'

export default function PartnersPage() {
  return (
    <>
      <PageHero
        title="Társközösségek"
        lead="Hasonló szemléletű közösségekkel és alapítványokkal működünk együtt a gyerekek és családok támogatásáért."
      />

      {/* Rogers Alapítvány — partner community. */}
      <section className="bg-white">
        <Container className="py-16">
          <article className="grid items-center gap-8 rounded-3xl border border-aqua/40 bg-mint-soft p-8 lg:grid-cols-[minmax(0,260px)_1fr]">
            <div className="mx-auto flex h-40 w-full max-w-xs items-center justify-center rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
              <img src={rogersLogo} alt="Rogers Alapítvány" className="max-h-full max-w-full object-contain" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-ink">
                Rogers Személyközpontú Oktatásért Alapítvány
              </h2>
              <span className="mt-3 block h-1 w-16 rounded bg-aqua" />
              <p className="mt-5 leading-relaxed text-ink/90">
                A személyközpontú pedagógia egyik hazai úttörője. Szemléletük és módszertanuk közel
                áll a Meseliget értékeihez: a gyermek elfogadása, a saját tempójú tanulás és a
                támogató közösség áll a középpontban. Több programunk is erre az alapra épül.
              </p>
            </div>
          </article>
        </Container>
      </section>

      {/* Supporters / funders. */}
      <section className="bg-mint">
        <Container className="py-16">
          <SectionHeading center>Támogatóink</SectionHeading>
          <p className="mx-auto mt-6 max-w-2xl text-center leading-relaxed text-ink/80">
            Programjainkat az alábbi szervezetek és intézmények támogatják.
          </p>
          <div className="mt-10">
            <PartnerStrip />
          </div>
        </Container>
      </section>
    </>
  )
}
