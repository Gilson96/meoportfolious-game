import * as Phaser from 'phaser'
import { useCallback, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { usePhaserGameConfig, useSaveGameSession, useShopSession } from './components/Hooks/useGameInitializationConfig'
import { Button } from './components/ui/button'
import { Loading } from './components/Loading/Loading'
import { useSessionId } from './components/Hooks/store'
import { ContactPanel } from './components/House/ContactPanel'
import { AboutPanel } from './components/House/AboutPanel'
import { CreditsHud } from './components/House/CreditsHud'

export function App() {
  const containerRef = useRef<HTMLDivElement>(null)
  const gameRef = useRef<Phaser.Game | null>(null)
  const { frame, panel, closePanel, progress, ready, isError } = usePhaserGameConfig(containerRef, gameRef);
  const { isError: createSessionError } = useSaveGameSession();
  // No stored session at startup means this load creates one: that's when the welcome intro plays
  const [playIntro] = useState(() => !useSessionId.getState().gameSessionId)
  const [loadingDone, setLoadingDone] = useState(false)
  const finishLoading = useCallback(() => {
    setLoadingDone(true)
    gameRef.current?.events.emit('loading-done')
  }, [])
  useShopSession(frame);

  const showFrame = frame && frame.provider !== 'shopify'

  return (
    <div className="relative h-svh w-full overflow-hidden bg-[#18171c]">
      <div ref={containerRef} className="h-full w-full" />
      {loadingDone && <CreditsHud />}
      {!loadingDone && (
        <Loading
          intro={playIntro}
          progress={progress}
          ready={ready}
          error={isError || createSessionError}
          onDone={finishLoading}
        />
      )}
      {showFrame && (
        <div className="fixed inset-0 z-50 bg-background">
          <iframe src={frame.shopLink} title={frame.name} className="h-full w-full border-0" />
          <Button
            variant="secondary"
            size="icon"
            aria-label="Close shop"
            className="absolute top-3 right-3"
            onClick={() => gameRef.current?.events.emit('close-frame')}
          >
            <X />
          </Button>
        </div>
      )}
      {panel === 'contact' && <ContactPanel onClose={closePanel} />}
      {panel === 'about' && <AboutPanel onClose={closePanel} />}
    </div>
  )
}

export default App
