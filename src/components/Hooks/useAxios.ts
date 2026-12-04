import axios from "axios";
import { useSessionId } from "../Hooks/store";

const instance = axios.create({
  // "/api" is proxied to the backend by Vite in dev; a deployed build sets VITE_API_URL instead
  baseURL: import.meta.env.VITE_API_URL ?? "/api",
  timeout: 0,
});

instance.interceptors.request.use((config) => {
  const { gameSessionId, shopSessionId } = useSessionId.getState()

  if (gameSessionId) config.headers.set('X-Game-Session', gameSessionId)
  if (shopSessionId) config.headers.set('X-Shop-Session', shopSessionId)
  return config
})

export default instance