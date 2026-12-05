import { createRoot } from "react-dom/client"
import "./index.css"
import App from "./App.tsx"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import axios from "axios";
import './components/Hooks/useEchoinstance'
import { aboutMeQuery, shopInfoQuery } from "./components/Hooks/useGetQueries";

axios.defaults.baseURL = import.meta.env.VITE_API_URL ?? "/api";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { refetchOnWindowFocus: false },
  },
});
// the panels' text is ready before anyone opens a panel
queryClient.prefetchQuery(aboutMeQuery);
queryClient.prefetchQuery(shopInfoQuery);

createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={queryClient}>
    <App />
  </QueryClientProvider>
)
