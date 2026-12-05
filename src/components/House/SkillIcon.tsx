import type { SkillIconPropsTypes } from "../dataTypes"
import { asset } from "../MainScene/sceneUtils"

export function SkillIcon({ icon, className = "size-10" }: SkillIconPropsTypes) {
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
