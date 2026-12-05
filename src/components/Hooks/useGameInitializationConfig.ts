import * as Phaser from "phaser"
import { useCallback, useEffect, useRef, useState, type RefObject } from "react"
import {
  useDeleteShopSession,
  usePostGameSession,
  usePostShopSession,
} from "./usePostQueries"
import MainScene from "../MainScene/MainScene"
import { PhaserMatterCollisionPlugin } from "phaser-matter-collision-plugin"
import { useGetGameSession, useGetShop } from "./useGetQueries"
import { useGameSession, useSessionId } from "./store"
import type { ArcadeGameTypes, HousePanelTypes, ShopTypes } from "../dataTypes"
import StoreScene from "../MainScene/ShopScene"
import SmoothPixelPipeline from "../MainScene/SmoothPixelPipeline"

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

export const useShopSession = (shopId: ShopTypes["id"] | null) => {
  const { mutate: openShopSession } = usePostShopSession()
  const { mutate: closeShopSession } = useDeleteShopSession()

  useEffect(() => {
    if (shopId === null) return
    openShopSession(shopId)

    return () => {
      if (useSessionId.getState().shopSessionId) closeShopSession()
    }
  }, [shopId])
}

export const usePhaserGameConfig = (
  containerRef: RefObject<HTMLDivElement | null>,
  gameRef: RefObject<Phaser.Game | null>
) => {
  const { gameSession, isError: sessionError } = useGetGameSession()
  const { shops, isError: shopsError } = useGetShop()
  const [shopId, setShopId] = useState<ShopTypes["id"] | null>(null)
  const [panel, setPanel] = useState<HousePanelTypes | null>(null)
  const [guidepost, setGuidepost] = useState<string | null>(null)
  const [percent, setPercent] = useState(0)
  const [ready, setReady] = useState(false)
  const [arcadeGame, setArcadeGame] = useState<ArcadeGameTypes | null>(null)
  const [checkout, setCheckout] = useState<"open" | "closed" | null>(null)
  const hasSession = !!gameSession
  const hasShops = !!shops

  useEffect(() => {
    if (gameRef.current || !containerRef.current || !gameSession || !shops)
      return
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      loader: { crossOrigin: "anonymous" },
      backgroundColor: "#333333",
      // pixel art is drawn by SmoothPixelPipeline (crisp pixels, soft seams), which samples LINEAR
      pixelArt: false,
      render: {
        // no multisampling: it costs GPU time on every pixel and does nothing for flat 2D sprites
        antialiasGL: false,
        // laptops with two GPUs run the game on the faster one
        powerPreference: "high-performance",
      },
      pipeline: { [SmoothPixelPipeline.KEY]: SmoothPixelPipeline } as unknown as Phaser.Types.Core.PipelineConfig,
      defaultPipeline: SmoothPixelPipeline.KEY,
      // mobile would otherwise swap in its own pipeline and lose the smoothing
      autoMobilePipeline: false,
      scene: [MainScene, StoreScene],
      scale: { mode: Phaser.Scale.RESIZE },
      parent: containerRef.current,
      physics: {
        default: "matter",
        matter: { gravity: { x: 0, y: 0 } },
      },
      plugins: {
        scene: [{ plugin: PhaserMatterCollisionPlugin, key: "matterCollision", mapping: "matterCollision" }],
      },
      callbacks: {
        preBoot: (game) => {
          const equippedSlug = useGameSession.getState().equipped_item_slug
          const equippedItem = gameSession.inventory.find((item) => item.sprite_key === equippedSlug) ?? gameSession.inventory[0]
          game.registry.set("equippedItem", equippedItem)
          // the pet in use comes back with the player after a reload
          const ownedPet = gameSession.inventory.find((item) => item.type === "pet" && item.id === gameSession.equipped_pet_id)
          game.registry.set("ownedPet", ownedPet ?? null)
          game.registry.set("credits", gameSession.credits)
          game.registry.set("shops", shops)
        },
      },
    })
    gameRef.current = game
    const handlers: Record<string, (...args: never[]) => void> = {
      "open-shop-session": setShopId,
      "close-shop-session": () => setShopId(null),
      "open-panel": setPanel,
      "open-guidepost": setGuidepost,
      // Phaser reports progress per file; a whole percent only re-renders when the number shown changes
      "load-progress": (value: number) => setPercent(Math.round(value * 100)),
      "scene-ready": () => setReady(true),
      "arcade-play": setArcadeGame,
      "checkout-open": () => setCheckout("open"),
      "checkout-closed": () => setCheckout("closed"),
    }
    Object.entries(handlers).forEach(([event, handler]) => game.events.on(event, handler))

    return () => {
      Object.entries(handlers).forEach(([event, handler]) => game.events.off(event, handler))
      game.destroy(true)
      gameRef.current = null
    }
  }, [hasSession, hasShops])

  useEffect(() => {
    if (gameSession)
      gameRef.current?.registry.set("credits", gameSession.credits)
  }, [gameSession?.credits])

  const closePanel = useCallback(() => {
    setPanel(null)
    gameRef.current?.events.emit("close-panel")
  }, [gameRef])

  const closeGuidepost = useCallback(() => {
    setGuidepost(null)
    gameRef.current?.events.emit("close-guidepost")
  }, [gameRef])

  // the panel's Enter button: leave the panel and walk into that shop
  const enterShopFromPanel = useCallback(
    (shopKey: string) => {
      setGuidepost(null)
      gameRef.current?.events.emit("enter-shop", shopKey)
    },
    [gameRef]
  )

  const closeArcade = useCallback(() => {
    setArcadeGame(null)
    gameRef.current?.events.emit("close-arcade")
  }, [gameRef])

  return {
    guidepost,
    closeGuidepost,
    enterShopFromPanel,
    arcadeGame,
    closeArcade,
    shopId,
    panel,
    closePanel,
    percent,
    ready,
    checkout,
    isError: sessionError || shopsError,
  }
}
