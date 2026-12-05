import { createRoot } from "react-dom/client"
import "./index.css"
import { App } from "./App.tsx"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import './components/Hooks/useEchoinstance'
import { aboutMeQuery, shopInfoQuery } from "./components/Hooks/useGetQueries";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { refetchOnWindowFocus: false },
  },
});
queryClient.prefetchQuery(aboutMeQuery);
queryClient.prefetchQuery(shopInfoQuery);

createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={queryClient}>
    <App />
  </QueryClientProvider>
)
