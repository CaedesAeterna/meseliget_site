import type { Block } from '../lib/content'
import { SiteAnchor, linkHref } from './links'

// Text written in the CMS. `blocks` come from text_to_blocks() in
// server/cms_lib.php; the look follows the event pages of the ECA site.
export default function Blocks({ blocks = [], className = '' }: { blocks?: Block[]; className?: string }) {
  return (
    <div className={`space-y-4 leading-relaxed text-ink/90 ${className}`}>
      {blocks.map((block, i) => (
        <BlockView key={i} block={block} />
      ))}
    </div>
  )
}

function BlockView({ block }: { block: Block }) {
  if (typeof block === 'string') {
    return (
      <p>
        <Rich text={block} />
      </p>
    )
  }
  if ('h' in block) {
    return (
      <h2 className="pt-4 font-display text-xl font-semibold text-ink">
        <Rich text={block.h} />
      </h2>
    )
  }
  if ('lead' in block) {
    return (
      <p className="text-lg leading-relaxed text-brand-dark">
        <Rich text={block.lead} />
      </p>
    )
  }
  if ('sig' in block) {
    return (
      <p className="text-right font-display italic text-muted">
        <Rich text={block.sig} />
      </p>
    )
  }
  return (
    <ul className="list-disc space-y-1.5 pl-6 text-left marker:text-coral">
      {block.list.map((item, i) => (
        <li key={i}>
          <Rich text={item} />
        </li>
      ))}
    </ul>
  )
}

// **bold** and [label](address) inside a line of text.
export function Rich({ text }: { text: string }) {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^\s)]+\))/).map((part, i) => {
    const bold = /^\*\*(.+)\*\*$/.exec(part)
    if (bold) return <strong key={i}>{bold[1]}</strong>
    const link = /^\[(.+)\]\((.+)\)$/.exec(part)
    const href = link && linkHref(link[2])
    if (!link || !href) return link ? link[1] : part
    return (
      <SiteAnchor key={i} href={href} className="font-medium text-brand-dark underline hover:text-coral-dark">
        {link[1]}
      </SiteAnchor>
    )
  })
}
