import { Link } from 'react-router-dom'
import HeroSlider from '../components/HeroSlider'
import PartnerStrip from '../components/PartnerStrip'
import { Container, SectionHeading, pillButton, Arrow } from '../components/ui'
import heartCollage from '../assets/content/heart-collage.png'
import jurtasuliImg from '../assets/content/jurtasuli.jpg'

const SERVICES = [
  {
    title: 'Projektfoglalkozások',
    text: 'Projektből finanszírozott, kiscsoportos gyermekfoglalkozások személyközpontú, projektalapú módszerekkel.',
  },
  {
    title: 'Ingyenes gyerekcsoportok',
    text: 'Természet & Tudományok délelőttök — ingyenes, élményalapú felfedező foglalkozások gyerekeknek.',
  },
  {
    title: 'Családi élményprogramok',
    text: 'Közös élmények szülőknek és gyerekeknek, amelyek erősítik a kapcsolatot és a közösséget.',
  },
  {
    title: 'Pedagógus képzések',
    text: 'Kreatív gondolkodást fejlesztő programok és képzések pedagógusoknak, gyerekekkel foglalkozó szakembereknek.',
  },
]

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

export default function HomePage() {
  return (
    <>
      {/* Hero slider — the wide photo-collage banners. */}
      <HeroSlider />

      {/* Featured new project — Jurtasuli, Érd (moved from the Rólunk page). */}
      <section className="bg-mint">
        <Container className="grid items-center gap-10 py-16 lg:grid-cols-2">
          <div className="order-2 overflow-hidden rounded-3xl shadow-sm ring-1 ring-black/5 lg:order-1">
            <img src={jurtasuliImg} alt="Jurtasuli — Érd" className="block h-full w-full object-cover" />
          </div>
          <div className="order-1 lg:order-2">
            <span className="inline-block rounded-full bg-coral/15 px-4 py-1 font-display text-sm font-semibold uppercase tracking-wide text-coral-dark">
              Új projekt — 2025
            </span>
            <div className="mt-3">
              <SectionHeading>Jurtasuli — Érd</SectionHeading>
            </div>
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

      {/* Intro — why choose us. */}
      <section className="bg-white">
        <Container className="grid items-center gap-10 py-16 lg:grid-cols-2">
          <div>
            <SectionHeading>Miért válassz minket?</SectionHeading>
            <p className="mt-6 leading-relaxed text-ink/90">
              A Meseliget Alapítvány közösségformáló erejét a <strong>családközpontúság</strong> és a
              gyerekek harmonikus fejlődését elősegítő, szeretetteljes légkör adja. Kiemelkedő
              szakmai tudással és tapasztalattal rendelkező csapatunk — pedagógusok, személyközpontú
              trénerek, ADHD szülő- és gyermekmentorok, mediátor — biztosítja a személyközpontú
              pedagógiai hátteret és annak alkalmazását.
            </p>
            <p className="mt-4 leading-relaxed text-ink/90">
              Fő tevékenységünk a sajátos nevelési igényű, változó képességű, érzékeny, atipikus,
              kiemelkedően tehetséges gyerekeket nevelő szülőknek kapcsolódási lehetőséget nyújtó
              programok szervezése — resztoratív szemléletben.
            </p>
            <p className="mt-6 font-display text-lg font-semibold text-coral">
              Mert mi is egy család vagyunk: gyerekeink vannak és szeretjük őket.
            </p>
          </div>
          <div className="overflow-hidden rounded-3xl shadow-sm ring-1 ring-black/5">
            <img
              src={heartCollage}
              alt="Miért fontos az elfogadó közösség? Fotókollázs a Meseliget foglalkozásairól"
              className="block h-full w-full object-cover"
            />
          </div>
        </Container>
      </section>

      {/* Choices + CTA. */}
      <section className="bg-mint">
        <Container className="py-16 text-center">
          <SectionHeading center>Segítünk megtalálni a megfelelő programot</SectionHeading>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-ink/80">
            Biztosan van ötletünk, hogyan találd meg a neked és gyermekednek megfelelő foglalkozást.
            Ha szeretnéd megtenni az első lépést, itt kezdheted!
          </p>
          <Link to="/kapcsolat" className={pillButton('mt-8')}>
            Vedd fel velünk a kapcsolatot
            <Arrow />
          </Link>
        </Container>
      </section>

      {/* Services. */}
      <section className="bg-white">
        <Container className="py-16">
          <SectionHeading center>Szolgáltatásaink</SectionHeading>
          <p className="mx-auto mt-6 max-w-2xl text-center text-lg leading-relaxed text-ink/80">
            Keresd meg a neked megfelelő szolgáltatásunkat.
          </p>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map((s) => (
              <div
                key={s.title}
                className="flex flex-col gap-4 rounded-2xl border border-aqua/40 bg-mint-soft p-6 transition-transform hover:-translate-y-1"
              >
                <Badge />
                <h3 className="font-display text-lg font-semibold text-ink">{s.title}</h3>
                <p className="text-sm leading-relaxed text-muted">{s.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Person-centered philosophy. */}
      <section className="bg-mint">
        <Container className="py-16 text-center">
          <SectionHeading center>Közösséget alkotunk</SectionHeading>
          <p className="mx-auto mt-6 max-w-3xl leading-relaxed text-ink/85">
            A foglalkozások személyközpontúak. A tanulásban a személyközpontú értékekre támaszkodunk,
            és projektpedagógiát használunk, kooperatív módszerekkel kiegészítve. Játék- és
            társasjáték-pedagógia, kreatív gondolkodást és képzeletet erősítő gyakorlatok, valamint
            digitális és interaktív alkalmazások is színesítik a tanulás-felfedezés folyamatát.
          </p>
          <p className="mx-auto mt-8 max-w-3xl font-display text-xl font-semibold leading-relaxed text-brand-dark sm:text-2xl">
            A tanulás lehet élmény, felfedezés, alkotás, együttlét, kreatív kibontakozás,
            tudatosság — és természetesen információszerzés is.
          </p>
        </Container>
      </section>

      {/* Partners. */}
      <section className="bg-white">
        <Container className="py-16">
          <SectionHeading center>Partnereink</SectionHeading>
          <div className="mt-10">
            <PartnerStrip />
          </div>
        </Container>
      </section>
    </>
  )
}
