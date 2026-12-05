import { queryOptions, useQuery } from "@tanstack/react-query"
import { isAxiosError } from "axios"
import type {
  AboutMeTypes,
  ShopInfoTypes,
  GameSessionInventoryTypes,
  GameSessionTypes,
  ShopRowTypes,
  ShopTypes,
} from "../dataTypes"
import { useSessionId } from "./store"
import instance from "./useAxios"

const isSessionRejected = (err: unknown) =>
  isAxiosError(err) && err.response?.status === 401

export const useGetGameSession = () => {
  const gameSessionId = useSessionId((state) => state.gameSessionId) ?? ""

  const { isLoading, isFetching, error, data, isError, refetch } = useQuery<
    GameSessionTypes & GameSessionInventoryTypes
  >({
    queryKey: ["gameSession", gameSessionId],
    queryFn: () =>
      instance
        .get(`/game-session`)
        .then((res) => res.data)
        .catch((err) => {
          const { gameSessionId: current, updateGameSessionId } =
            useSessionId.getState()
          if (isSessionRejected(err) && current === gameSessionId)
            updateGameSessionId(null)
          throw err
        }),
    enabled: !!gameSessionId,
    retry: (failureCount, err) => !isSessionRejected(err) && failureCount < 3,
  })

  return { isLoading, isFetching, error, gameSession: data, isError, refetch }
}

export const useGetShop = () => {
  const { isLoading, isFetching, error, data, isError } = useQuery<ShopTypes[]>(
    {
      queryKey: ["shop"],
      queryFn: () =>
        instance.get(`/shop`).then((res) =>
          res.data.map(({ id, config }: ShopRowTypes): ShopTypes => ({ ...config, id }))
        ),
    }
  )

  return { isLoading, isFetching, error, shops: data, isError }
}

// the About Me and info-board text: it changes rarely, so it is fetched once (prefetched in main.tsx)
export const aboutMeQuery = queryOptions({
  queryKey: ["aboutMe"],
  queryFn: () => instance.get<AboutMeTypes>("/about-me").then((res) => res.data),
  staleTime: Infinity,
})

// keyed by the shop's sprite_key
export const shopInfoQuery = queryOptions({
  queryKey: ["shopInfo"],
  queryFn: () => instance.get<Record<string, ShopInfoTypes>>("/shop-info").then((res) => res.data),
  staleTime: Infinity,
})
