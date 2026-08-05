import { Container, PageHero, SectionHeading } from '../components/ui'
import PartnerStrip from '../components/PartnerStrip'
import rogersLogo from '../assets/partners/rogers.png'

// The foundation's shared value pillars (named on the WP Társközösségek page);
// the short glosses use the site's own language from its other pages.
const PILLARS = [
  { title: 'Személyközpontúság', text: 'A gyermek elfogadása, autonómiája és belső motivációja áll a középpontban.' },
  { title: 'Permakultúrás szemlélet', text: 'Természetközeli, fenntartható gondolkodás és a közösségi kertek kultúrája.' },
  { title: 'Resztoratív szemlélet', text: 'Konfliktus helyett kapcsolat — büntetés helyett jóvátétel és helyreállítás.' },
  { title: 'Holisztikus szemlélet', text: 'A gyermeket és a családot egész emberként, teljes környezetében nézzük.' },
]

export default function PartnersPage() {
  return (
    <>
      <PageHero
        title="Társközösségek"
        lead="Hasonló szemléletű közösségekkel és alapítványokkal működünk együtt a gyerekek és családok támogatásáért."
      />

      {/* Intro — how the foundation thinks about partnerships + its value pillars. */}
      <section className="bg-white">
        <Container className="py-16">
          <div className="mx-auto max-w-3xl space-y-4 text-center leading-relaxed text-ink/90">
            <p>
              A Meseliget együttműködő kapcsolatokban gondolkodik és tervez. A permakultúra
              szemléletét követve szociális hálózatot szeretnénk építeni, és partnerként részt venni,
              hogy közös céljainkat hatékonyabban érjük el.
            </p>
            <p>
              Partnerségeinkben fontos a közös szemlélet képviselete és működtetése a mindennapokban
              is. Ezek mentén tervezzük projektjeinket, és kapcsolódunk a hasonló szemléletű
              közösségekhez.
            </p>
          </div>

          <div className="mt-12">
            <SectionHeading center>Szemléletünk pillérei</SectionHeading>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {PILLARS.map((p) => (
                <div key={p.title} className="rounded-2xl border border-aqua/40 bg-mint-soft p-6">
                  <span className="block h-1.5 w-10 rounded bg-coral" />
                  <h3 className="mt-4 font-display text-lg font-semibold text-ink">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{p.text}</p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* Rogers Alapítvány — partner community. */}
      <section className="bg-mint">
        <Container className="py-16">
          <article className="grid items-start gap-8 rounded-3xl border border-aqua/40 bg-white p-8 lg:grid-cols-[minmax(0,260px)_1fr]">
            <div className="mx-auto flex h-40 w-full max-w-xs items-center justify-center rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
              <img src={rogersLogo} alt="Rogers Alapítvány" className="max-h-full max-w-full object-contain" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-ink">
                Rogers Személyközpontú Oktatásért Alapítvány
              </h2>
              <span className="mt-3 block h-1 w-16 rounded bg-aqua" />
              <div className="mt-5 space-y-4 leading-relaxed text-ink/90">
                <p>
                  A Rogers Alapítvány és a Meseliget együttműködését közös értékek és hosszú távú
                  szakmai gondolkodás kapcsolja össze. Mindkét szervezet hisz abban, hogy a tanulás
                  alapja a biztonságos, elfogadó emberi kapcsolat, a kíváncsiság, a belső motiváció és
                  a valódi részvétel.
                </p>
                <p>
                  A Rogers Alapítvány több mint húsz éve dolgozik a személyközpontú pedagógia hazai és
                  nemzetközi fejlesztésén — képzéseken, közösségi programokon és nemzetközi
                  projektekben. Munkájának középpontjában Carl Rogers humanisztikus szemlélete és
                  értékei állnak: az empátia, a hitelesség, a bizalom és a feltétel nélküli pozitív
                  elfogadás.
                </p>
                <p>
                  A két szervezet közösen dolgozik olyan hazai és nemzetközi kezdeményezéseken,
                  amelyek az érzelmi biztonságot, a kreativitást, a közösségi tanulást, a természethez
                  való kapcsolódást és a gyerekek egyéni útjainak támogatását helyezik középpontba.
                  Együttműködésünk célja olyan emberléptékű pedagógiai terek és módszerek létrehozása,
                  amelyekben jól esik jelen lenni, tanulni és kapcsolódni.
                </p>
              </div>
            </div>
          </article>
        </Container>
      </section>

      {/* Supporters / funders. */}
      <section className="bg-white">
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
