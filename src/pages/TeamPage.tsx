import { Container, PageHero } from '../components/ui'

// Team members from the live site's menu. Individual bios/photos live on the WP
// site; we show a clean roster here and can pull each person's details into a
// detail page later. Only roles we actually know are stated (Kis Bálint = tanító).
type Member = { name: string; role?: string }
const MEMBERS: Member[] = [
  { name: 'Lendek Réka' },
  { name: 'Hegedűs Julianna' },
  { name: 'Csizmazia Katalin' },
  { name: 'Bús-Pipicz Dorottya' },
  { name: 'Kis Bálint', role: 'tanító' },
  { name: 'Mucska Viktória' },
]

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export default function TeamPage() {
  return (
    <>
      <PageHero
        title="Csapatunk"
        lead="Kiemelkedő szakmai tudással és tapasztalattal rendelkező csapat: pedagógusok, személyközpontú trénerek, ADHD szülő- és gyermekmentorok, mediátor."
      />

      <section className="bg-white">
        <Container className="py-16">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {MEMBERS.map((m) => (
              <div
                key={m.name}
                className="flex flex-col items-center gap-4 rounded-2xl border border-aqua/40 bg-mint-soft p-8 text-center transition-transform hover:-translate-y-1"
              >
                <span className="grid h-20 w-20 place-items-center rounded-full bg-aqua font-display text-2xl font-semibold text-ink">
                  {initials(m.name)}
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold text-ink">{m.name}</h3>
                  <p className="mt-1 text-sm text-muted">{m.role ?? 'a Meseliget csapata'}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-10 text-center text-sm text-muted">
            A részletes bemutatkozások hamarosan elérhetők lesznek.
          </p>
        </Container>
      </section>
    </>
  )
}
