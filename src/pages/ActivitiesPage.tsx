import { Container, PageHero } from '../components/ui'

const ACTIVITIES = [
  {
    title: 'Kreatív Kamasz Kaláka',
    text: 'Közösségformáló, egymást támogató és elfogadáson alapuló alkalmak kamaszoknak — kézzel-fogható alkotással és kreativitással.',
  },
  {
    title: 'Pedagógus programok — képzések',
    text: 'Kreatív gondolkodást fejlesztő programok és képzések pedagógusoknak, gyerekekkel foglalkozó szakembereknek, személyközpontú szemléletben.',
  },
  {
    title: 'Családi élményprogramok',
    text: 'Közös élmények szülőknek és gyerekeknek, amelyek erősítik a kapcsolatot, a közösséget és a gyerekek harmonikus fejlődését.',
  },
]

export default function ActivitiesPage() {
  return (
    <>
      <PageHero
        title="Foglalkozások"
        lead="A foglalkozások személyközpontúak — projektpedagógia, kooperatív és kreatív módszerek, játékos felfedezés."
      />

      <section className="bg-white">
        <Container className="py-16">
          <div className="grid gap-8 lg:grid-cols-3">
            {ACTIVITIES.map((a) => (
              <div key={a.title} className="flex flex-col rounded-2xl border border-aqua/40 bg-mint-soft p-8">
                <span className="mb-5 h-1.5 w-12 rounded bg-coral" />
                <h3 className="font-display text-xl font-semibold text-ink">{a.title}</h3>
                <p className="mt-4 leading-relaxed text-muted">{a.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-mint">
        <Container className="py-16 text-center">
          <p className="mx-auto max-w-3xl font-display text-xl font-semibold leading-relaxed text-brand-dark sm:text-2xl">
            A tanulás lehet élmény, felfedezés, alkotás, együttlét, kreatív kibontakozás —
            és természetesen információszerzés is.
          </p>
        </Container>
      </section>
    </>
  )
}
