import { useEchoPublic } from "@laravel/echo-react"
import { useGameSession, useSessionId } from "./store"
import { useGetShop } from "./useGetQueries"
import type { GameSessionInventoryTypes, ItemTypes } from "../dataTypes"

export const GameSessionEvents = ({ onUpdate, onPet }: { onUpdate: () => void, onPet: (pet: ItemTypes) => void }) => {
    const { shops } = useGetShop()
    const gameSessionId = useSessionId((state) => state.gameSessionId)
    const updateEquipped_item_slug = useGameSession((state) => state.updateEquipped_item_slug)
    const updateCredits = useGameSession((state) => state.updateCredits)
    
    useEchoPublic<GameSessionInventoryTypes>(`game-session.${gameSessionId}`, "GameSessionInventoryUpdated", (res) => {
            const item = res.inventory[res.inventory.length - 1]
            const shop = shops?.find((shop) => shop.id === item.shop_id)
            updateCredits(res.credits)
            if (shop?.sprite_key === 'pet_shop') {
                onPet(item)
                return
            }
            updateEquipped_item_slug(item.sprite_key)
            onUpdate()
        },
        [gameSessionId, shops],
    )
    return <></>
}
