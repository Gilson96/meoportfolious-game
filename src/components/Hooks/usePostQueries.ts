import { useMutation } from "@tanstack/react-query"
import { useGameSession, useSessionId } from "./store"
import type { ShopTypes } from "../dataTypes"
import instance from "./api"

export const usePostGameSession = () => {
  const updateGameSessionId = useSessionId((state) => state.updateGameSessionId)

  return useMutation({
    mutationFn: () => {
      return instance
        .post<{ id: string }>("/game-session", useGameSession.getState())
        .then((res) => res.data)
    },
    onSuccess: (data) => updateGameSessionId(data.id),
  })
}

export const usePostShopSession = () => {
  const updateShopSessionId = useSessionId((state) => state.updateShopSessionId)

  return useMutation({
    mutationFn: (shopId: ShopTypes["id"]) => {
      return instance
        .post<{ id: string; purchase_token: string }>(`/shop/${shopId}/session`)
        .then((res) => res.data)
    },
    onSuccess: (data) => updateShopSessionId(data.id, data.purchase_token),
  })
}

export const useDeleteShopSession = () => {
  const updateShopSessionId = useSessionId((state) => state.updateShopSessionId)

  return useMutation({
    mutationFn: () => instance.delete("/shop-session"),
    onSettled: () => updateShopSessionId(null),
  })
}
