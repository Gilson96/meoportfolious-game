import { memo, useEffect } from 'react'
import type { ArcadeGameTypes } from '../dataTypes'

const GAME_TITLES: Record<ArcadeGameTypes, string> = {
  snake: 'Snake',
  'tic-tac-toe': 'Tic-Tac-Toe',
  memory: 'Memory',
}

// Resolve the assets host defensively: a missing or relative VITE_ASSETS_URL must never crash the app on load.
function resolveGamesOrigin(): string {
  try {
    return new URL(import.meta.env.VITE_ASSETS_URL ?? '', window.location.href).origin
  } catch {
    return window.location.origin
  }
}

const GAMES_ORIGIN = resolveGamesOrigin()

export const ArcadeOverlay = memo(function ArcadeOverlay({ game, onClose }: { game: ArcadeGameTypes; onClose: () => void }) {
  useEffect(() => {
    // The games live on the assets host and tell us when the player presses Esc inside them.
    const onMessage = (event: MessageEvent) => {
      if (event.origin === GAMES_ORIGIN && event.data?.type === 'close-arcade') onClose()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('message', onMessage)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('message', onMessage)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 sm:p-6">
      <div className="relative flex h-full max-h-[720px] w-full max-w-[720px] flex-col rounded-md border-[3px] border-[#2b1a10] bg-[#18171c] shadow-[inset_0_0_0_2px_#e0aa72,0_3px_0_#2b1a10]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close game"
          className="absolute top-2 right-2 z-10 size-8 rounded border-[3px] border-[#2b1a10] bg-[#c48a55] text-lg leading-none text-[#2b1a10]"
        >
          ×
        </button>
        <iframe
          title={GAME_TITLES[game]}
          src={`${import.meta.env.VITE_ASSETS_URL}/Games/${game}/index.html`}
          className="h-full w-full rounded-md"
          allow="autoplay"
          autoFocus
        />
      </div>
    </div>
  )
})

export default ArcadeOverlay
