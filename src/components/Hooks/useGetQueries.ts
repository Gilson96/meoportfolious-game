import { useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import type { GameSessionInventoryTypes, GameSessionTypes, ItemTypes, ShopRowTypes, ShopTypes } from "../dataTypes";
import { useSessionId } from "./store";
import instance from "./useAxios";

const toProxyPath = (url: string) => new URL(url, window.location.origin).pathname;

const isSessionRejected = (err: unknown) => isAxiosError(err) && err.response?.status === 401;


export const useGetGameSession = () => {
  const gameSessionId = useSessionId((state) => state.gameSessionId) ?? ''

  const { isLoading, isFetching, error, data, isError, refetch } = useQuery<GameSessionTypes & GameSessionInventoryTypes>({
    queryKey: ["gameSession", gameSessionId],
    queryFn: () =>
      instance
        .get(`/game-session`)
        .then((res) => ({
          ...res.data,
          inventory: res.data.inventory.map((item: ItemTypes) => ({
            ...item,
            textureURL: toProxyPath(item.textureURL),
            atlasURL: toProxyPath(item.atlasURL),
          })),
        }))
        .catch((err) => {
          // The backend rejects missing, unknown and expired (1h) sessions with 401.
          // Drop the stored id so useSaveGameSession creates a fresh one. Only clear it
          // if it's still the id that failed, so a late response can't wipe a newer session.
          const { gameSessionId: current, updateGameSessionId } = useSessionId.getState()
          if (isSessionRejected(err) && current === gameSessionId) updateGameSessionId(null)
          throw err
        }),
    enabled: !!gameSessionId,
    retry: (failureCount, err) => !isSessionRejected(err) && failureCount < 3,
  });

  return { isLoading, isFetching, error, gameSession: data, isError,refetch};
};

export const useGetShop = () => {
  const { isLoading, isFetching, error, data, isError } = useQuery<ShopTypes[]>({
    queryKey: ["shop"],
    queryFn: () =>
      instance.get(`/shop`).then((res) =>
        res.data.map(({ id, config }: ShopRowTypes): ShopTypes => ({
          ...config,
          id,
          textureURL: toProxyPath(config.textureURL),
          atlasURL: toProxyPath(config.atlasURL),
        }))
      ),
  });

  return { isLoading, isFetching, error, shops: data, isError };
};

