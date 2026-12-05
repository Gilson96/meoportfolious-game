import axios from "axios";
import { useSessionId } from "./store";

const instance = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "/api",
});

instance.interceptors.request.use((config) => {
  const { gameSessionId, shopSessionId } = useSessionId.getState()

  if (gameSessionId) config.headers.set('X-Game-Session', gameSessionId)
  if (shopSessionId) config.headers.set('X-Shop-Session', shopSessionId)
  return config
})

export default instance