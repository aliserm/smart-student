import { defineConfig } from "vite";

export default defineConfig({
  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: true,

    allowedHosts: [
      "localhost",
      "127.0.0.1",
      ".trycloudflare.com",
    ],

    watch: {
      usePolling: true,
      interval: 500,
    },

    proxy: {
      "/api": {
        target: "http://nginx:80",
        changeOrigin: false,
      },
    },
  },
});