import { Link } from 'react-router-dom'
import { Container, PageHero, SectionHeading, pillButton, Arrow } from '../components/ui'
import aboutImg from '../assets/content/about.jpg'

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

      <section className="bg-mint">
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
