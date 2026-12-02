import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5175,
    strictPort: true,
    proxy: {
      "/meoportfolious-assets": "http://localhost:8000",
      "/api": {
        target: "https://manual-improper-cottage.ngrok-free.dev",
        changeOrigin: true,
        headers: { "ngrok-skip-browser-warning": "true" },
      },
      // Laravel Reverb (WebSocket server on :8080). Echo connects to the dev
      // server at /app/{key}; Vite upgrades and forwards it to Reverb.
      "/app/": {
        target: "ws://localhost:8080",
        ws: true,
      },
    },
  }
})