import * as Phaser from 'phaser'
import { useCallback, useEffect, useRef, useState } from 'react'
import { usePhaserGameConfig, useSaveGameSession, useShopSession } from './components/Hooks/useGameInitializationConfig'
import { Loading, PixelSpinner } from './components/Loading/Loading'
import { useSessionId } from './components/Hooks/store'
import { AboutPanel } from './components/House/AboutPanel'
import { ShopInfoPanel } from './components/House/ShopInfoPanel'
import { CreditsHud } from './components/House/CreditsHud'
import { GameSessionEvents } from './components/Hooks/useEcho'
import { ArcadeOverlay } from './components/House/ArcadeOverlay'
import { VirtualJoystick } from './components/House/VirtualJoystick'
import { AboutButton } from './components/House/AboutButton'
import { ControlsHint } from './components/House/ControlsHint'
import type { ItemTypes } from './components/dataTypes'

export function App() {
  const containerRef = useRef<HTMLDivElement>(null)
  const gameRef = useRef<Phaser.Game | null>(null)
  const { guidepost, closeGuidepost, enterShopFromPanel, shopId, panel, openAbout, closePanel, percent, ready, checkout, arcadeGame, closeArcade, isError } = usePhaserGameConfig(containerRef, gameRef);
  const { isError: createSessionError } = useSaveGameSession();
  const [playIntro] = useState(() => !useSessionId.getState().gameSessionId)
  const [loadingDone, setLoadingDone] = useState(false)
  const finishLoading = useCallback(() => {
    setLoadingDone(true)
    gameRef.current?.events.emit('loading-done')
  }, [])
  useShopSession(shopId);
  const [purchased, setPurchased] = useState(false)
  const onPurchase = useCallback(() => {
    setPurchased(true)
    gameRef.current?.events.emit('close-checkout')
  }, [])
  const onPet = useCallback((pet: ItemTypes) => {
    gameRef.current?.events.emit('pet-purchased', pet)
    gameRef.current?.events.emit('close-checkout')
  }, [])
  useEffect(() => {
    if (purchased && checkout === 'closed') window.location.reload()
  }, [purchased, checkout])
  const skipCheckoutWait = useCallback(() => gameRef.current?.events.emit('skip-checkout-wait'), [])
  useEffect(() => {
    if (checkout !== 'receiving') return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') skipCheckoutWait()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [checkout, skipCheckoutWait])

  return (
    <div className="relative h-svh w-full overflow-hidden bg-[#18171c]">
      <div ref={containerRef} className="h-full w-full" />
      <GameSessionEvents onUpdate={onPurchase} onPet={onPet} />
      {loadingDone && <CreditsHud />}
      {loadingDone && <VirtualJoystick />}
      {loadingDone && !panel && !guidepost && !arcadeGame && !checkout && (
        <>
          <AboutButton onOpen={openAbout} />
          <ControlsHint />
        </>
      )}
      {arcadeGame && <ArcadeOverlay game={arcadeGame} onClose={closeArcade} />}
      {(checkout === 'open' || checkout === 'receiving') && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-black/50"
          onClick={checkout === 'receiving' ? skipCheckoutWait : undefined}
        >
          <PixelSpinner />
          {checkout === 'receiving' && (
            <>
              <p role="status" className="pixel-title animate-pop-in text-lg motion-reduce:animate-none">
                Checking your order...
              </p>
              <p className="font-pixel text-sm text-[#f6e7c8]/80">Press Esc or click to skip</p>
            </>
          )}
        </div>
      )}
      {!loadingDone && (
        <Loading
          intro={playIntro}
          percent={percent}
          ready={ready}
          error={isError || createSessionError}
          onDone={finishLoading}
        />
      )}
      {panel === 'about' && <AboutPanel onClose={closePanel} />}
      {guidepost && <ShopInfoPanel shopKey={guidepost} onClose={closeGuidepost} onEnter={enterShopFromPanel} />}
    </div>
  )
}
