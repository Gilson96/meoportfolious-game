import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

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
      "/api": {
        target:
          "https://meoportfolious-backend-production-ojb8n3.laravel.cloud",
        changeOrigin: true,
      },
      "/app/": {
        target: process.env.VITE_REVERB_HOST,
        ws: true,
        changeOrigin: true,
        secure: true,
      },
    },
  },
})
