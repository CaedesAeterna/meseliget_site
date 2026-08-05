import { Container, PageHero } from '../components/ui'
import kepzeldElCover from '../assets/books/kepzeld-el-cover.png'

// Book catalogue. Adding a book = append here. The `price`/`buy` fields are the
// hook for the future könyvvásárlás (cart/checkout) feature — for now "Megrendelem"
// opens a pre-filled order email, which is a real, working order path until the
// online purchase flow is built.
type Book = {
  title: string
  author: string
  cover: string
  blurb: string[]
  price?: string // e.g. "4 900 Ft" — shown when set; wire to checkout later
}

const ORDER_EMAIL = 'meseligetalapitvany@gmail.com'

const BOOKS: Book[] = [
  {
    title: 'Képzeld el! — Tanítás a képzelet erejével',
    author: 'Kieran Egan',
    cover: kepzeldElCover,
    blurb: [
      'A Grawemeyer Award-díjnyertes kanadai pedagógus, Kieran Egan megmutatja, hogyan lehet átalakítani a diákok tanulását, és hogyan segíthetünk nekik értelmesebben és kreatívabban gondolkodni. Ennek a folyamatnak a középpontjában a képzelőerő áll — egy hatékony tanulási folyamat mozgatórugója.',
      'A könyv rávilágít arra, hogyan működik a gyerekek képzelete a tanulás alatt, és hogyan fejleszti a kognitív eszközök megszerzése a tanulás hatékonyságát. Széleskörűen alkalmazható oktatási eszköztárat kínál — mese, ritmus, dráma, ellentétek, elbeszélés —, és különböző korosztályokra, tantárgyakra kidolgozott leckevázlatokat is bemutat.',
    ],
  },
]

function orderHref(title: string) {
  const subject = encodeURIComponent(`Könyvrendelés: ${title}`)
  const body = encodeURIComponent(
    `Kedves Meseliget Alapítvány!\n\nSzeretném megrendelni a következő könyvet: ${title}.\n\nNév:\nCím:\nPéldányszám:\n\nKöszönettel:`,
  )
  return `mailto:${ORDER_EMAIL}?subject=${subject}&body=${body}`
}

function BookCard({ book }: { book: Book }) {
  return (
    <article className="grid items-center gap-8 rounded-3xl border border-aqua/40 bg-white p-6 shadow-sm sm:p-8 lg:grid-cols-[minmax(0,320px)_1fr]">
      <div className="mx-auto w-full max-w-xs overflow-hidden rounded-2xl shadow-md ring-1 ring-black/5">
        <img src={book.cover} alt={`${book.title} — borító`} className="block h-full w-full object-cover" />
      </div>
      <div>
        <h3 className="font-display text-2xl font-bold text-ink">{book.title}</h3>
        <p className="mt-1 text-brand">{book.author}</p>
        <div className="mt-5 space-y-4 leading-relaxed text-ink/90">
          {book.blurb.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <div className="mt-7 flex flex-wrap items-center gap-4">
          {/* NOTE: online purchase (cart + checkout) plugs in here. For now this is
              a real order-by-email link. When commerce is added, swap this for the
              add-to-cart / buy handler and show `book.price`. */}
          <a
            href={orderHref(book.title)}
            className="inline-flex items-center gap-2 rounded-full bg-coral px-7 py-3 font-display text-base font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-coral-dark"
          >
            Megrendelem
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </a>
          {book.price ? (
            <span className="font-display text-lg font-semibold text-ink">{book.price}</span>
          ) : (
            <span className="text-sm text-muted">Az online vásárlás hamarosan elérhető lesz.</span>
          )}
        </div>
      </div>
    </article>
  )
}

export default function PublicationsPage() {
  return (
    <>
      <PageHero
        title="Kiadványok"
        lead="Könyvek a Meseliget gondozásában — szakmai kiadványok szülőknek, pedagógusoknak, gyerekekkel foglalkozó szakembereknek."
      />

      <section className="bg-white">
        <Container className="py-14">
          <p className="mx-auto max-w-3xl text-center leading-relaxed text-ink/85">
            Olyan szakmai könyvek fordítását támogatjuk, amelyek kulcsfontosságúak és hasznosak
            lehetnek szülőknek, pedagógusoknak és gyerekekkel foglalkozó szakembereknek: segítő,
            módszertani kiadványok, amelyeket már kipróbáltak, alkalmaztak sajátos nevelési igényű
            gyerekekkel — és valós eredmények születtek használatuk során.
          </p>
        </Container>
      </section>

      <section className="bg-mint">
        <Container className="space-y-10 py-14">
          {BOOKS.map((b) => (
            <BookCard key={b.title} book={b} />
          ))}
        </Container>
      </section>
    </>
  )
}
