import axios from "axios";
import { useSessionId } from "./store";

const instance = axios.create({
  // "/api" is proxied to the backend by Vite in dev; a deployed build sets VITE_API_URL instead
  baseURL: import.meta.env.VITE_API_URL ?? "/api",
});

// every request carries the session ids, so the backend knows whose game and shop it is
instance.interceptors.request.use((config) => {
  const { gameSessionId, shopSessionId } = useSessionId.getState()

  if (gameSessionId) config.headers.set('X-Game-Session', gameSessionId)
  if (shopSessionId) config.headers.set('X-Shop-Session', shopSessionId)
  return config
})

export default instance