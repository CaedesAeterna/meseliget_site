import { useEffect, useState } from 'react'
import { useContent } from '../lib/content'

// The homepage hero on the live site is a rotating slider of wide (2050×780)
// photo-collage banners with the "Meseliget Alapítvány" wordmark baked in. The
// container keeps the exact image aspect ratio so the banner is never cropped
// (the wordmark sits at the bottom of each image).
export default function HeroSlider() {
  const { hero: slides } = useContent()
  const [i, setI] = useState(0)

  // Auto-advance only when there is more than one slide.
  useEffect(() => {
    if (slides.length < 2) return
    const id = setInterval(() => setI((v) => (v + 1) % slides.length), 5500)
    return () => clearInterval(id)
  }, [slides.length])

  if (slides.length === 0) return null

  return (
    <div className="relative aspect-[2050/780] w-full overflow-hidden bg-white">
      {slides.map((s, idx) => (
        <img
          key={s.image}
          src={s.image}
          alt={s.alt ?? ''}
          aria-hidden={idx !== i}
          className={
            'absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ' +
            (idx === i ? 'opacity-100' : 'opacity-0')
          }
        />
      ))}
      {/* Dots */}
      {slides.length > 1 && (
        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
          {slides.map((s, idx) => (
            <button
              key={s.image}
              type="button"
              onClick={() => setI(idx)}
              aria-label={`${idx + 1}. dia`}
              className={
                'h-2.5 w-2.5 rounded-full transition-colors ' +
                (idx === i ? 'bg-coral' : 'bg-white/80 ring-1 ring-black/10 hover:bg-white')
              }
            />
          ))}
        </div>
      )}
    </div>
  )
}
