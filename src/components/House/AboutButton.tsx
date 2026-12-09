import { memo } from "react"
import { UserRound } from "lucide-react"

export const AboutButton = memo(function AboutButton({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="About me"
      className="fixed right-4 bottom-4 z-40 grid size-16 cursor-pointer place-items-center rounded-full border-[3px] border-[#2b1a10] bg-[#c48a55] text-[#2b1a10] shadow-[inset_0_0_0_2px_#e0aa72,0_3px_0_#2b1a10] select-none active:translate-y-0.5 active:shadow-[inset_0_0_0_2px_#e0aa72,0_1px_0_#2b1a10] sm:size-14"
    >
      <UserRound className="size-7" strokeWidth={2.5} aria-hidden="true" />
    </button>
  )
})
