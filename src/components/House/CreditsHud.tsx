import { memo } from 'react'
import { useGameSession } from '../Hooks/store'
import { asset } from '../MainScene/sceneUtils'
import { useGetGameSession } from '../Hooks/useGetQueries'

export const CreditsHud = memo(function CreditsHud() {
  const { gameSession } = useGetGameSession()
  const storedCredits = useGameSession((state) => state.amountSpend)
  const credits = gameSession?.credits ?? storedCredits

  return (
    <div
      role="status"
      aria-label={`${credits} credits`}
      className="pointer-events-none fixed top-3 right-3 z-40 flex items-center gap-2 rounded-md border-[3px] border-[#2b1a10] bg-[#c48a55] py-1 pr-3 pl-1.5 shadow-[inset_0_0_0_2px_#e0aa72,0_3px_0_#2b1a10] select-none sm:top-4 sm:right-4"
    >
      <img src={asset("UI/coin.png")} alt="" width={32} height={32} className="size-8 [image-rendering:pixelated]" />
      <span className="pixel-title text-xl font-medium! tabular-nums sm:text-2xl">
        {credits.toLocaleString()}
      </span>
    </div>
  )
})

export default CreditsHud
