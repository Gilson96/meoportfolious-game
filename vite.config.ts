import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vitest/config"

export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    __BUILD_ID__: JSON.stringify(process.env.COMMIT_REF ?? Date.now().toString(36)),
  },
  test: {
    include: ["src/**/*.test.ts"],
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
    },
  },
})
