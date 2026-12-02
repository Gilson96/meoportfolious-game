import { configureEcho } from "@laravel/echo-react";

// Reverb runs on localhost:8080 and is reached through the Vite dev server's
// "/app/" WebSocket proxy (see vite.config.ts), so connect back to this page's
// own host and port instead of a separate Reverb host.
const pagePort = Number(window.location.port) || undefined;

configureEcho({
    broadcaster: "reverb",
    key: import.meta.env.VITE_REVERB_APP_KEY,
    wsHost: window.location.hostname,
    wsPort: pagePort ?? 80,
    wssPort: pagePort ?? 443,
    forceTLS: window.location.protocol === "https:",
    enabledTransports: ["ws", "wss"],
})
