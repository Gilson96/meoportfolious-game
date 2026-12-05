import { memo, useCallback, useEffect } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { useEchoPublic } from "@laravel/echo-react"
import { useGameSession, useSessionId } from "./store"
import { useGetShop } from "./useGetQueries"
import type { GameSessionEventsPropsTypes, GameSessionInventoryTypes, ItemPurchasedMessageTypes } from "../dataTypes"

const SHOP_ORIGIN = `https://${import.meta.env.VITE_SHOPIFY_STORE_DOMAIN || "b1rjj1-wi.myshopify.com"}`

const isItemPurchased = (data: unknown): data is ItemPurchasedMessageTypes =>
    typeof data === "object" &&
    data !== null &&
    (data as ItemPurchasedMessageTypes).type === "item-purchased" &&
    typeof (data as ItemPurchasedMessageTypes).credits === "number"

export const GameSessionEvents = memo(function GameSessionEvents({ onUpdate, onPet }: GameSessionEventsPropsTypes) {
    const { shops } = useGetShop()
    const gameSessionId = useSessionId((state) => state.gameSessionId)
    const updateEquipped_item_slug = useGameSession((state) => state.updateEquipped_item_slug)
    const updateCredits = useGameSession((state) => state.updateCredits)
    const queryClient = useQueryClient()

    const setCredits = useCallback((credits: number) => {
        updateCredits(credits)
        queryClient.setQueryData<GameSessionInventoryTypes>(["gameSession", gameSessionId], (old) => old && { ...old, credits })
    }, [gameSessionId, queryClient, updateCredits])

    useEffect(() => {
        const onMessage = (event: MessageEvent) => {
            if (event.origin !== SHOP_ORIGIN || !isItemPurchased(event.data)) return
            setCredits(event.data.credits)
        }
        window.addEventListener("message", onMessage)
        return () => window.removeEventListener("message", onMessage)
    }, [setCredits])

    useEchoPublic<GameSessionInventoryTypes>(`game-session.${gameSessionId}`, "GameSessionInventoryUpdated", (res) => {
            const boughtKey = res.purchased?.[res.purchased.length - 1]
            const item = res.inventory.find((entry) => entry.sprite_key === boughtKey)
                ?? res.inventory[res.inventory.length - 1]
            const shop = shops?.find((shop) => shop.id === item.shop_id)
            setCredits(res.credits)
            if (shop?.sprite_key === 'pet_shop') {
                onPet(item)
                return
            }
            updateEquipped_item_slug(item.sprite_key)
            onUpdate()
        },
        [gameSessionId, shops, setCredits],
    )
    return null
})
