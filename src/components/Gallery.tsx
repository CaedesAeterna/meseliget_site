import { useRef, useState } from 'react'
import type { Picture } from '../lib/content'

// Square thumbnails; a click opens the picture large, with arrows, swiping and
// Esc. Same behaviour as the ECA site's gallery, on the browser's own <dialog>.
export default function Gallery({ pictures = [], className = '' }: { pictures?: Picture[]; className?: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const touchX = useRef(0)
  const [at, setAt] = useState(0)
  if (pictures.length === 0) return null

  const step = (by: number) => setAt((i) => (i + by + pictures.length) % pictures.length)
  const close = () => dialog.current?.close()
  const shown = pictures[at]

  return (
    <section className={className}>
      <h2 className="font-display text-xl font-semibold text-ink">Galéria</h2>
      <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {pictures.map((p, i) => (
          <li key={p.image}>
            <button
              type="button"
              onClick={() => {
                setAt(i)
                dialog.current?.showModal()
              }}
              aria-label={p.alt || `${i + 1}. kép megnyitása`}
              className="group block w-full overflow-hidden rounded-xl bg-aqua/20"
            >
              <img
                src={p.image}
                alt=""
                loading="lazy"
                className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-label="Galéria"
        onClick={(e) => e.target === e.currentTarget && close()}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') step(1)
          if (e.key === 'ArrowLeft') step(-1)
        }}
        onTouchStart={(e) => {
          touchX.current = e.touches[0].clientX
        }}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - touchX.current
          if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1)
        }}
        className="m-auto max-h-none max-w-[94vw] bg-transparent text-white backdrop:bg-black/90"
      >
        <figure>
          <img src={shown?.image} alt={shown?.alt ?? ''} className="mx-auto max-h-[80vh] max-w-full rounded-lg object-contain" />
          <figcaption className="mt-3 text-center text-sm">
            {shown?.alt}
            <span className="block text-white/70">
              {at + 1} / {pictures.length}
            </span>
          </figcaption>
        </figure>
        {pictures.length > 1 && (
          <>
            <RoundButton label="Előző kép" className="left-3 top-1/2 -translate-y-1/2" path="M15 5l-7 7 7 7" onClick={() => step(-1)} />
            <RoundButton label="Következő kép" className="right-3 top-1/2 -translate-y-1/2" path="M9 5l7 7-7 7" onClick={() => step(1)} />
          </>
        )}
        <RoundButton label="Bezárás" className="right-3 top-3" path="M6 6l12 12M18 6L6 18" onClick={close} />
      </dialog>
    </section>
  )
}

function RoundButton({ label, path, className, onClick }: { label: string; path: string; className: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`fixed grid h-11 w-11 place-items-center rounded-full bg-black/50 text-white ring-1 ring-white/30 transition-colors hover:bg-white/30 ${className}`}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d={path} />
      </svg>
    </button>
  )
}
