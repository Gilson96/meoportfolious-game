import { useEffect, useState } from 'react'

// How long the welcome text stays centered after rising, before the loading panel appears
const WELCOME_HOLD_MS = 700
// Minimum time the loading panel stays up, so a fast load doesn't just flash it
const MIN_LOADING_MS = 600
const FADE_OUT_MS = 600

type Phase = 'welcome' | 'loading'

type LoadingProps = {
  // Play the "Welcome to" rise. Off when the tab already has a game session (e.g. a reload)
  intro: boolean
  progress: number // 0 to 1
  ready: boolean
  error?: boolean
  onDone: () => void
}

export function Loading({ intro, progress, ready, error = false, onDone }: LoadingProps) {
  const [phase, setPhase] = useState<Phase>(intro ? 'welcome' : 'loading')
  // Without the intro, or with reduced motion, there's no rise animation to wait for
  const [risen, setRisen] = useState(
    () => !intro || window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [minLoadingElapsed, setMinLoadingElapsed] = useState(false)
  const percent = Math.round(Math.min(Math.max(ready ? 1 : progress, 0), 1) * 100)

  // Hold the welcome text once it has landed, then bring in the loading panel
  useEffect(() => {
    if (!risen || phase !== 'welcome') return
    const id = setTimeout(() => setPhase('loading'), WELCOME_HOLD_MS)
    return () => clearTimeout(id)
  }, [risen])

  useEffect(() => {
    if (phase !== 'loading') return
    const id = setTimeout(() => setMinLoadingElapsed(true), MIN_LOADING_MS)
    return () => clearTimeout(id)
  }, [phase])

  const leaving = phase === 'loading' && ready && minLoadingElapsed

  useEffect(() => {
    if (!leaving) return
    const id = setTimeout(onDone, FADE_OUT_MS)
    return () => clearTimeout(id)
  }, [leaving, onDone])

  const showPanel = phase === 'loading'

  return (
    <div
      className="absolute inset-0 z-20 flex items-center justify-center overflow-hidden bg-[#18171c]/85 px-4 backdrop-blur-md transition-opacity ease-out data-[phase=leaving]:pointer-events-none data-[phase=leaving]:opacity-0"
      style={{ transitionDuration: `${FADE_OUT_MS}ms` }}
      data-phase={leaving ? 'leaving' : phase}
    >
      <div
        className={`relative flex flex-col items-center transition-transform duration-500 ease-out ${showPanel ? '-translate-y-12 sm:-translate-y-16' : ''}`}
      >
        <h1
          onAnimationEnd={() => setRisen(true)}
          className={`flex flex-col ${intro ? 'animate-rise-in' : ''} items-center gap-3 text-center motion-reduce:animate-none sm:gap-4`}
        >
          <span className="pixel-title text-[clamp(1.25rem,5vw,2.5rem)]">Welcome to</span>
          <span className="pixel-title text-[clamp(2rem,8.5vw,6rem)]">Meoportfolious</span>
        </h1>

        {showPanel && (
          <div
            role={error ? 'alert' : 'progressbar'}
            aria-valuemin={error ? undefined : 0}
            aria-valuemax={error ? undefined : 100}
            aria-valuenow={error ? undefined : percent}
            aria-label={error ? undefined : 'Loading the game'}
            className="absolute top-full mt-10 flex w-max max-w-[calc(100vw-2rem)] animate-pop-in flex-col items-center gap-4 rounded-lg border-4 border-[#2b1a10] bg-[#7a4a2a] px-10 py-6 shadow-[inset_0_0_0_3px_#a8693c,0_6px_0_#2b1a10] motion-reduce:animate-none sm:mt-14"
          >
            {error ? (
              <p className="pixel-title max-w-64 text-center text-base leading-snug normal-case">
                Couldn't reach the game. Refresh to try again.
              </p>
            ) : (
              <>
                <PixelSpinner />
                <p className="pixel-title text-lg tabular-nums">Loading {percent}%</p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

const DOTS = 8

// Eight square "pixels" in a ring, each fading in turn so the ring appears to spin
export function PixelSpinner() {
  return (
    <div aria-hidden className="relative size-14">
      {Array.from({ length: DOTS }, (_, i) => (
        <span
          key={i}
          className="absolute top-1/2 left-1/2 -mt-1.5 -ml-1.5 size-3"
          style={{ transform: `rotate(${(360 / DOTS) * i}deg) translateY(-1.25rem)` }}
        >
          <span
            className="block size-full animate-pixel-fade bg-[#f6c445] shadow-[0_0_0_2px_#2b1a10] motion-reduce:animate-none"
            style={{ animationDelay: `${(i - DOTS) * 0.1}s` }}
          />
        </span>
      ))}
    </div>
  )
}

export default Loading
