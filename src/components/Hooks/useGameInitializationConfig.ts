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
  const [progress, setProgress] = useState(0)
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
      pixelArt: false,
      scene: [MainScene, StoreScene],
      scale: {
        mode: Phaser.Scale.RESIZE,
      },
      parent: containerRef.current,
      physics: {
        default: "matter",
        matter: {
          // debug: true,
          gravity: { x: 0, y: 0 },
        },
      },
      plugins: {
        scene: [
          {
            plugin: PhaserMatterCollisionPlugin,
            key: "matterCollision",
            mapping: "matterCollision",
          },
        ],
      },
      callbacks: {
        preBoot: (game) => {
          const equippedSlug = useGameSession.getState().equipped_item_slug
          const equippedItem =
            gameSession.inventory.find(
              (item) => item.sprite_key === equippedSlug
            ) ?? gameSession.inventory[0]
          game.registry.set("equippedItem", equippedItem)
          // the pet in use comes back with the player after a reload
          game.registry.set(
            "ownedPet",
            gameSession.inventory.find(
              (item) => item.type === "pet" && item.id === gameSession.equipped_pet_id
            ) ?? null
          )
          game.registry.set("credits", gameSession.credits)
          game.registry.set("shops", shops)
        },
      },
    })
    gameRef.current = game
    game.events.on("open-shop-session", (id: ShopTypes["id"]) => setShopId(id))
    game.events.on("close-shop-session", () => setShopId(null))
    game.events.on("open-panel", (kind: HousePanelTypes) => setPanel(kind))
    game.events.on("open-guidepost", (key: string) => setGuidepost(key))
    game.events.on("load-progress", setProgress)
    game.events.once("scene-ready", () => setReady(true))
    game.events.on("arcade-play", (name: ArcadeGameTypes) => setArcadeGame(name))
    game.events.on("checkout-open", () => setCheckout("open"))
    game.events.on("checkout-closed", () => setCheckout("closed"))

    return () => {
      game.events.off("open-shop-session")
      game.events.off("close-shop-session")
      game.events.off("open-panel")
      game.events.off("open-guidepost")
      game.events.off("load-progress")
      game.events.off("scene-ready")
      game.events.off("arcade-play")
      game.events.off("checkout-open")
      game.events.off("checkout-closed")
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
    progress,
    ready,
    checkout,
    isError: sessionError || shopsError,
  }
}
