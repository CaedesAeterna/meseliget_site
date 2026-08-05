import rogers from '../assets/partners/rogers.png'
import emmi from '../assets/partners/emmi.jpg'
import nszi from '../assets/partners/nszi.jpg'
import nfszk from '../assets/partners/nfszk.png'
import belugy from '../assets/partners/belugyminiszterium.png'
import euTamogatas from '../assets/partners/eu-tamogatas.png'

// Partner / supporter logos. Opaque (JPG) logos sit on the same white cards as the
// transparent ones so everything blends on the mint background — the same pattern
// used on the ECA site.
const PARTNERS = [
  { src: rogers, alt: 'Rogers Személyközpontú Oktatásért Alapítvány' },
  { src: emmi, alt: 'Emberi Erőforrások Minisztériuma' },
  { src: belugy, alt: 'Belügyminisztérium' },
  { src: nszi, alt: 'Nemzeti Szociálpolitikai Intézet' },
  { src: nfszk, alt: 'NFSZK' },
  { src: euTamogatas, alt: 'Európai Uniós támogatás' },
]

export default function PartnerStrip() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-5">
      {PARTNERS.map((p) => (
        <div
          key={p.alt}
          className="flex h-24 w-40 items-center justify-center rounded-xl bg-white p-4 shadow-sm ring-1 ring-black/5"
        >
          <img src={p.src} alt={p.alt} className="max-h-full max-w-full object-contain" />
        </div>
      ))}
    </div>
  )
}
