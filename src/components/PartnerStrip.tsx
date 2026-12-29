import { useContent } from '../lib/content'
import { SiteAnchor } from './links'

// Supporter logos. Opaque (JPG) logos sit on the same white cards as the
// transparent ones, so everything blends in on any background.
export default function PartnerStrip() {
  const { supporters } = useContent()
  const card = 'flex h-24 w-40 items-center justify-center rounded-xl bg-white p-4 shadow-sm ring-1 ring-black/5'
  return (
    <div className="flex flex-wrap items-center justify-center gap-5">
      {supporters.map((s) => {
        const logo = <img src={s.image} alt={s.name} title={s.name} className="max-h-full max-w-full object-contain" />
        return s.href ? (
          <SiteAnchor key={s.id} href={s.href} className={card + ' transition-shadow hover:shadow-md'}>
            {logo}
          </SiteAnchor>
        ) : (
          <div key={s.id} className={card}>
            {logo}
          </div>
        )
      })}
    </div>
  )
}
