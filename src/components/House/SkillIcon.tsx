import { skillIcons, type SkillIconKeys } from "./skillIcons"

// A brand mark in its colour on a dark tile.
export function SkillIcon({
  icon,
  className = "size-10",
}: {
  icon: SkillIconKeys
  className?: string
}) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-sm border-2 border-[#2b1a10] bg-[#2b1a10] ${className}`}
      aria-hidden
    >
      <svg viewBox="0 0 24 24" className="size-[60%]" fill={skillIcons[icon].color}>
        <path d={skillIcons[icon].path} />
      </svg>
    </span>
  )
}
