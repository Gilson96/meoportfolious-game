import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
import type {
  GameActionsTypes,
  GameSessionTypes,
  SessionIdActionsTypes,
  SessionIdTypes,
} from "../dataTypes"

export const useSessionId = create<SessionIdTypes & SessionIdActionsTypes>()(
  persist(
    (set) => ({
      gameSessionId: null,
      shopSessionId: null,
      shopPurchaseToken: null,
      welcomedSessionId: null,
      updateGameSessionId: (gameSessionId) => set({ gameSessionId }),
      updateShopSessionId: (shopSessionId, shopPurchaseToken = null) => set({ shopSessionId, shopPurchaseToken }),
      updateWelcomedSessionId: (welcomedSessionId) =>
        set({ welcomedSessionId }),
    }),
    {
      name: "session-id",
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        gameSessionId: state.gameSessionId,
        welcomedSessionId: state.welcomedSessionId,
      }),
    }
  )
)

export const useGameSession = create<GameSessionTypes & GameActionsTypes>()(
  persist(
    (set) => ({
      equipped_item_slug: "",
      amountSpend: 0,
      updateCredits: (amountSpend) => set({ amountSpend }),
      updateEquipped_item_slug: (equipped_item_slug) =>
        set({ equipped_item_slug }),
    }),
    { name: "game-session", storage: createJSONStorage(() => sessionStorage) }
  )
)
