import { Container, PageHero } from '../components/ui'

type Project = { title: string; period?: string; text: string; href?: string; hrefLabel?: string }

const PROJECTS: Project[] = [
  {
    title: 'Erasmus+ ECA projekt',
    period: '2025–2026',
    text: 'Emóció · Kogníció · Akció — nemzetközi Erasmus+ pedagógiai program a személyközpontú, érzelmekre és a képzeletre építő tanulásért.',
    href: 'https://ecaproject.eu/',
    hrefLabel: 'ecaproject.eu',
  },
  {
    title: 'Rogers Jurtasuli',
    period: '2025–',
    text: 'Permakultúrás kertben álló jurta ad teret a nyugodt, saját tempójú, közösségben zajló tanulásnak Érden.',
    href: 'https://jurtasulierd.hu/',
    hrefLabel: 'jurtasulierd.hu',
  },
  {
    title: 'Szülő2025',
    period: '2025',
    text: 'Az NSZI és a Belügyminisztérium támogatásával, kifejezetten szülőknek terveztük — ADHD témában.',
  },
  {
    title: 'Kreatív Kaláka',
    period: '2023–2024',
    text: 'Közösségformáló, egymást támogató és elfogadáson alapuló alkalmak. „Modern kaláka” a kor igényeihez igazodva. Helyszínek: Budapest, Szeged, Szentendre, Cegléd.',
  },
  {
    title: 'Szülők a természetben & közösségben',
    text: 'Szülősegítő foglalkozások projekt — kapcsolódás, feltöltődés és közösség a szabadban.',
  },
  {
    title: 'Kreatív gondolkodást fejlesztő program',
    period: '2021',
    text: 'Pedagógusoknak és gyerekekkel foglalkozóknak szóló, kreatív gondolkodást fejlesztő program.',
  },
  {
    title: 'Komplex edukációs terv Családoknak',
    period: '2020 — lezárult',
    text: 'Az alapítvány első átfogó, családoknak szóló edukációs programja.',
  },
]

export default function ProjectsPage() {
  return (
    <>
      <PageHero title="Projektek" lead="Programjaink és projektjeink a gyerekek, szülők és pedagógusok támogatásáért." />

      <section className="bg-white">
        <Container className="py-16">
          <div className="grid gap-6 md:grid-cols-2">
            {PROJECTS.map((p) => (
              <article
                key={p.title}
                className="flex flex-col rounded-2xl border border-aqua/40 bg-mint-soft p-7 transition-transform hover:-translate-y-1"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-xl font-semibold text-ink">{p.title}</h3>
                  {p.period && (
                    <span className="shrink-0 rounded-full bg-aqua px-3 py-1 text-xs font-semibold text-ink">
                      {p.period}
                    </span>
                  )}
                </div>
                <p className="mt-3 flex-1 leading-relaxed text-muted">{p.text}</p>
                {p.href && (
                  <a
                    href={p.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand hover:text-brand-dark hover:underline"
                  >
                    {p.hrefLabel} →
                  </a>
                )}
              </article>
            ))}
          </div>
        </Container>
      </section>
    </>
  )
}
