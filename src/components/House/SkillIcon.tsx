import { skillIcons } from "./skillIcons"

// A brand mark in its colour on a dark tile. The icon names come from the backend, so an unknown
// one shows nothing instead of breaking the panel.
export function SkillIcon({
  icon,
  className = "size-10",
}: {
  icon: string
  className?: string
}) {
  const mark = skillIcons[icon as keyof typeof skillIcons]
  if (!mark) return null
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-sm border-2 border-[#2b1a10] bg-[#2b1a10] ${className}`}
      aria-hidden
    >
      <svg viewBox="0 0 24 24" className="size-[60%]" fill={mark.color}>
        <path d={mark.path} />
      </svg>
    </span>
  )
}
