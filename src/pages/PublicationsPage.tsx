import Blocks from '../components/Blocks'
import { Arrow, Container, EmptyNote, PageHero } from '../components/ui'
import { useContent, type Book } from '../lib/content'

// The `price` field is the hook for the future könyvvásárlás (cart/checkout): for
// now "Megrendelem" opens a pre-filled order email — a real, working order path
// until the online purchase flow exists.
function orderHref(email: string, title: string) {
  const subject = encodeURIComponent(`Könyvrendelés: ${title}`)
  const body = encodeURIComponent(
    `Kedves Meseliget Alapítvány!\n\nSzeretném megrendelni a következő könyvet: ${title}.\n\nNév:\nCím:\nPéldányszám:\n\nKöszönettel:`,
  )
  return `mailto:${email}?subject=${subject}&body=${body}`
}

function BookCard({ book, email }: { book: Book; email: string }) {
  return (
    <article className="grid items-center gap-8 rounded-3xl border border-aqua/40 bg-white p-6 shadow-sm sm:p-8 lg:grid-cols-[minmax(0,320px)_1fr]">
      <div className="mx-auto w-full max-w-xs overflow-hidden rounded-2xl shadow-md ring-1 ring-black/5">
        <img src={book.cover} alt={`${book.title} — borító`} className="block h-full w-full object-cover" />
      </div>
      <div>
        <h3 className="font-display text-2xl font-bold text-ink">{book.title}</h3>
        {book.author && <p className="mt-1 text-brand">{book.author}</p>}
        <Blocks blocks={book.blurb} className="mt-5" />
        <div className="mt-7 flex flex-wrap items-center gap-4">
          {/* NOTE: online purchase (cart + checkout) plugs in here. For now this is
              a real order-by-email link. When commerce is added, swap this for the
              add-to-cart / buy handler and show `book.price`. */}
          {email && (
            <a
              href={orderHref(email, book.title)}
              className="inline-flex items-center gap-2 rounded-full bg-coral px-7 py-3 font-display text-base font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-coral-dark"
            >
              Megrendelem
              <Arrow />
            </a>
          )}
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
  const { books, site } = useContent()
  return (
    <>
      <PageHero title={site.books.title} lead={site.books.lead} />

      {site.books.body.length > 0 && (
        <section className="bg-white">
          <Container className="py-14">
            <Blocks blocks={site.books.body} className="mx-auto max-w-3xl text-center" />
          </Container>
        </section>
      )}

      <section className="bg-mint">
        <Container className="space-y-10 py-14">
          {books.length === 0 && <EmptyNote>Hamarosan új kiadványokkal jelentkezünk.</EmptyNote>}
          {books.map((b) => (
            <BookCard key={b.id} book={b} email={site.contact.email} />
          ))}
        </Container>
      </section>
    </>
  )
}
