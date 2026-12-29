import type { ReactNode } from 'react'
import type { Doc, Picture } from '../lib/content'
import Gallery from './Gallery'
import { BackLink, Container, PageHero } from './ui'
import { Documents } from './links'

type DetailPageProps = {
  title: string
  lead?: string
  back: { to: string; label: string }
  image?: string
  files?: Doc[]
  gallery?: Picture[]
  children: ReactNode // the text column
}

// The page of one project, activity or event: title band, text with a picture
// beside it, then documents and the gallery.
export default function DetailPage({ title, lead, back, image, files, gallery, children }: DetailPageProps) {
  return (
    <>
      <PageHero title={title} lead={lead} />

      <section className="bg-white">
        <Container className="py-12 sm:py-16">
          <BackLink to={back.to}>{back.label}</BackLink>

          <div className="mt-8 grid gap-10 lg:grid-cols-3">
            <div className="lg:col-span-2">
              {children}
              <Documents files={files} className="mt-10" />
            </div>
            {image && (
              <div className="lg:col-span-1">
                <div className="overflow-hidden rounded-3xl border border-aqua/40 shadow-sm ring-1 ring-black/5">
                  <img src={image} alt={title} className="block w-full object-cover" />
                </div>
              </div>
            )}
          </div>

          <Gallery pictures={gallery} className="mt-14" />
        </Container>
      </section>
    </>
  )
}
