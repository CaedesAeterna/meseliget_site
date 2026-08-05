import { Link } from 'react-router-dom'
import { Container, PageHero, SectionHeading, pillButton, Arrow } from '../components/ui'
import aboutImg from '../assets/content/about.jpg'
import jurtasuliImg from '../assets/content/jurtasuli.jpg'

export default function AboutPage() {
  return (
    <>
      <PageHero
        title="Rólunk"
        lead="Szakemberekkel és szülőkkel közösen a gyerekek jólétéért és fejlődéséért."
      />

      <section className="bg-white">
        <Container className="grid items-center gap-10 py-16 lg:grid-cols-2">
          <div className="space-y-4 leading-relaxed text-ink/90">
            <p>
              A Meseliget Edukációs és Személyiségfejlesztő Alapítvány <strong>2020-ban</strong>{' '}
              kezdte tevékenységét. Fő célja a sajátos nevelési igényű (SNI), tanulási és magatartási
              nehézséggel küzdő (BTMN), valamint egyéb speciális nevelési igényű — kiemelkedően
              tehetséges, hátrányos vagy halmozottan hátrányos helyzetű — gyermekek életminőségének
              javítása, oktatása, fejlesztése és az inklúzió megvalósításának segítése.
            </p>
            <p>
              Célunk olyan alternatív tanulási környezetet biztosítani közösségi csoport keretein
              belül, amelyben a gyermekek kis létszámú, inkluzív csoportban tanulhatnak, és ahol
              speciális szükségleteik széles spektrumon figyelembe vannak véve. Alternatív és kreatív
              módszereket alkalmazunk személyközpontúan, fejlesztve kognitív képességeiket és
              szociális kompetenciájukat.
            </p>
            <p>
              Családoknak abban tudunk segíteni, hogy megtalálják gyermekük számára a legmegfelelőbb
              egyéni vagy kiscsoportos oktatási módszereket, vagy ha szükséges, a megfelelő
              intézményt. Különböző szakterületekről (ADHD, autizmus) hasonló szemléletű
              alapítványokkal, szakemberekkel vagyunk kapcsolatban.
            </p>
          </div>
          <div className="overflow-hidden rounded-3xl shadow-sm ring-1 ring-black/5">
            <img src={aboutImg} alt="Meseliget foglalkozás" className="block h-full w-full object-cover" />
          </div>
        </Container>
      </section>

      {/* Highlighted new project. */}
      <section className="bg-mint">
        <Container className="grid items-center gap-10 py-16 lg:grid-cols-2">
          <div className="order-2 overflow-hidden rounded-3xl shadow-sm ring-1 ring-black/5 lg:order-1">
            <img src={jurtasuliImg} alt="Jurtasuli — Érd" className="block h-full w-full object-cover" />
          </div>
          <div className="order-1 lg:order-2">
            <SectionHeading>Új projekt — 2025</SectionHeading>
            <p className="mt-4 font-display text-xl font-semibold text-coral">
              „Békén hagyott kertben békén hagyott lélek!”
            </p>
            <p className="mt-4 leading-relaxed text-ink/90">
              Egy permakultúrás kertben álló jurta ad teret a nyugodt, saját tempójú, közösségben
              zajló tanulásnak <strong>Jurtasuli</strong> néven, Érden. Jelenleg a készülődés zajlik,
              hogy mihamarabb elindulhassunk a teljes programunkkal.
            </p>
            <a
              href="https://jurtasulierd.hu/"
              target="_blank"
              rel="noopener noreferrer"
              className={pillButton('mt-8')}
            >
              jurtasulierd.hu
              <Arrow />
            </a>
          </div>
        </Container>
      </section>

      <section className="bg-white">
        <Container className="py-16 text-center">
          <SectionHeading center>Ismerd meg a csapatunkat</SectionHeading>
          <p className="mx-auto mt-6 max-w-2xl leading-relaxed text-ink/80">
            Pedagógusok, személyközpontú trénerek, mentorok és mediátor — közösen a gyerekek
            harmonikus fejlődéséért.
          </p>
          <Link to="/csapatunk" className={pillButton('mt-8')}>
            Csapatunk
            <Arrow />
          </Link>
        </Container>
      </section>
    </>
  )
}
