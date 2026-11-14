import { useMutation } from "@tanstack/react-query";
import { useGameSession, useSessionId } from "../Hooks/store";
import type { ShopTypes } from "../dataTypes";
import instance from "./useAxios";

export const usePostGameSession = () => {
    const updateGameSessionId = useSessionId((state) => state.updateGameSessionId)

    const {isPending, error,isError, isSuccess, mutate} = useMutation({
        mutationFn: () => {
            return instance
                .post<{ id: string }>('/game-session', useGameSession.getState())
                .then((res) => res.data)
        },
        onSuccess: (data) => updateGameSessionId(data.id)
    })

    return {isPending, error,isError, isSuccess, mutate}
}

export const usePostShopSession = () => {
    const updateShopSessionId = useSessionId((state) => state.updateShopSessionId)
    
    const {isPending, error,isError, isSuccess, mutate} = useMutation({
        mutationFn: (shopId: ShopTypes['id']) => {
            return instance
                .post<{ id: string }>(`/shop/${shopId}/session`, null, {
                    headers: {'X-Game-Session': useSessionId.getState().gameSessionId ?? ''}
                })
                .then((res) => res.data)
        },
        onSuccess: (data) => updateShopSessionId(data.id)
    })

    return {isPending, error,isError, isSuccess, mutate}
}

export const useDeleteShopSession = () => {
    const updateShopSessionId = useSessionId((state) => state.updateShopSessionId)

    const {isPending, error,isError, isSuccess, mutate} = useMutation({
        mutationFn: () => instance.delete('/shop-session'),
        onSettled: () => updateShopSessionId(null) // onSettled() = Drop the id even if the request fails.
    })

    return {isPending, error,isError, isSuccess, mutate}
}

export type ContactMessageTypes = {
    name: string
    email: string
    message: string
    // a field people never see; bots fill it in, and the backend drops those
    website: string
}

export const usePostContact = () => {
    const {isPending, error, isError, isSuccess, mutate, reset} = useMutation({
        mutationFn: (message: ContactMessageTypes) => instance.post('/contact', message).then((res) => res.data),
    })

    return {isPending, error, isError, isSuccess, mutate, reset}
}
