import type { Member } from '../lib/content'

// A member's photo filling its frame, or their initial while there is none.
export default function Portrait({ member, className = '' }: { member: Member; className?: string }) {
  if (member.image) {
    return <img src={member.image} alt={member.name} loading="lazy" className={`h-full w-full object-cover ${className}`} />
  }
  return (
    <span aria-hidden="true" className="grid h-full w-full place-items-center font-display text-7xl font-semibold text-brand">
      {member.name.charAt(0)}
    </span>
  )
}
