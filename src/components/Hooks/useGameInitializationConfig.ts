import * as Phaser from 'phaser'
import { useCallback, useEffect, useRef, useState, type RefObject } from "react"
import { useDeleteShopSession, usePostGameSession, usePostShopSession } from "./usePostQueries"
import MainScene from "../MainScene/MainScene"
import { PhaserMatterCollisionPlugin } from "phaser-matter-collision-plugin"
import { useGetGameSession, useGetShop } from './useGetQueries'
import { useSessionId } from './store'
import type { HousePanelTypes, ShopFrameTypes } from '../dataTypes'
import StoreScene from '../MainScene/ShopScene'

// Creates a game session whenever there isn't one: on a new tab, and again
// after the stored one is rejected (useGetGameSession clears it on 401)
export const useSaveGameSession = () => {
  const { mutate, isError } = usePostGameSession()
  const gameSessionId = useSessionId((state) => state.gameSessionId)
  const requestedRef = useRef(false)

  useEffect(() => {
    if (gameSessionId) {
      requestedRef.current = false
      return
    }
    if (requestedRef.current) return
    requestedRef.current = true
    mutate()
  }, [gameSessionId])

  return { isError }
}

export const useShopSession = (frame: ShopFrameTypes | null) => {
  const { mutate: openShopSession } = usePostShopSession()
  const { mutate: closeShopSession } = useDeleteShopSession()
  const shopId = frame?.shopId

  useEffect(() => {
    if (shopId === undefined) return
    openShopSession(shopId)

    return () => {
      if (useSessionId.getState().shopSessionId) closeShopSession()
    }
  }, [shopId])
}

export const usePhaserGameConfig = (containerRef: RefObject<HTMLDivElement | null>, gameRef: RefObject<Phaser.Game | null>) => {
  const { gameSession, isError: sessionError } = useGetGameSession()
  const { shops, isError: shopsError } = useGetShop()
  const [frame, setFrame] = useState<ShopFrameTypes | null>(null)
  const [panel, setPanel] = useState<HousePanelTypes | null>(null)
  const [progress, setProgress] = useState(0)
  const [ready, setReady] = useState(false)
  const hasSession = !!gameSession
  const hasShops = !!shops

  useEffect(() => {
    if (gameRef.current || !containerRef.current || !gameSession || !shops) return
  
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      backgroundColor: '#333333',
      pixelArt: false,
      scene: [MainScene, StoreScene],
      scale: {
        mode: Phaser.Scale.RESIZE
      },
      parent: containerRef.current,
      physics: {
        default: 'matter',
        matter: {
          debug: true,
          gravity: { x: 0, y: 0 }
        }
      },
      plugins: {
        scene: [
          {
            plugin: PhaserMatterCollisionPlugin,
            key: 'matterCollision',
            mapping: 'matterCollision'
          }
        ]
      },
      callbacks: {
        preBoot: (game) => {
          game.registry.set('equippedItem', gameSession.inventory[0])
          game.registry.set('credits', gameSession.credits)
          game.registry.set('shops', shops)
        }
      }
    })

    gameRef.current = game
    game.events.on('open-frame', (data: ShopFrameTypes) => setFrame(data))
    game.events.on('close-frame', () => setFrame(null))
    game.events.on('open-panel', (kind: HousePanelTypes) => setPanel(kind))
    game.events.on('load-progress', setProgress)
    game.events.once('scene-ready', () => setReady(true))

    return () => {
      game.events.off('open-frame')
      game.events.off('close-frame')
      game.events.off('open-panel')
      game.events.off('load-progress')
      game.events.off('scene-ready')
      game.destroy(true)
      gameRef.current = null
    }
  }, [hasSession, hasShops])

  // keep the game's copy of the credits current (StoreScene blocks checkout at 0)
  useEffect(() => {
    if (gameSession) gameRef.current?.registry.set('credits', gameSession.credits)
  }, [gameSession?.credits])

  // the panel tells the game it's gone, so the player can move again
  const closePanel = useCallback(() => {
    setPanel(null)
    gameRef.current?.events.emit('close-panel')
  }, [gameRef])

  return { frame, panel, closePanel, progress, ready, isError: sessionError || shopsError }
}