import { useEffect, useState } from 'react'
import hero1 from '../assets/hero/hero-1.jpg'
import hero2 from '../assets/hero/hero-2.jpg'
import hero3 from '../assets/hero/hero-3.jpg'

// The homepage hero on the live site is a rotating slider of wide (2050×780)
// photo-collage banners with the "Meseliget Alapítvány" wordmark baked in. We
// reproduce it as a lightweight cross-fade slider. The container keeps the exact
// image aspect ratio so the banner is never cropped (the wordmark sits at the
// bottom of each image).
const SLIDES = [hero1, hero2, hero3]

export default function HeroSlider() {
  const [i, setI] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % SLIDES.length), 5500)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="relative aspect-[2050/780] w-full overflow-hidden bg-white">
      {SLIDES.map((src, idx) => (
        <img
          key={src}
          src={src}
          alt=""
          aria-hidden={idx !== i}
          className={
            'absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ' +
            (idx === i ? 'opacity-100' : 'opacity-0')
          }
        />
      ))}
      {/* Dots */}
      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
        {SLIDES.map((_, idx) => (
          <button
            key={idx}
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
    </div>
  )
}
