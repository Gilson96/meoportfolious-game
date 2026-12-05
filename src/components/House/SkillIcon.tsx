import { asset } from "../MainScene/sceneUtils"

// A brand mark in its colour on a dark tile: UI/skills/<icon>.svg in meoportfolious-assets (Simple
// Icons, CC0). The icon names come from the backend, so a missing logo hides its tile instead.
export function SkillIcon({ icon, className = "size-10" }: { icon: string; className?: string }) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-sm border-2 border-[#2b1a10] bg-[#2b1a10] ${className}`}
      aria-hidden
    >
      <img
        src={asset(`UI/skills/${icon}.svg`)}
        alt=""
        className="size-[60%]"
        onError={(event) => event.currentTarget.parentElement?.classList.add("hidden")}
      />
    </span>
  )
}
