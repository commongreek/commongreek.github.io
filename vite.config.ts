/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import preact from "@preact/preset-vite";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    preact(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: "script-defer",
      includeAssets: ["icons/apple-touch-icon.png", "icons/icon.svg"],
      manifest: {
        name: "Common Greek",
        short_name: "Common Greek",
        description: "Daily Koine Greek study: vocab, reading and speaking.",
        lang: "en",
        start_url: "./",
        scope: "./",
        display: "standalone",
        orientation: "portrait",
        // Manifest colors are fixed values: they match the light "bg" and "accent" tokens.
        background_color: "#F6F7F9",
        theme_color: "#2F55C8",
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
          {
            src: "icons/icon-maskable-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        // The app, plus the book list and lexicon (made by `npm run data`).
        globPatterns: [
          "**/*.{js,css,html,svg,png,woff2}",
          "data/books.json",
          "data/lexicon.json",
          "data/passages.json",
        ],
        navigateFallback: "index.html",
        // Each book and examples file is saved the first time it loads, then read from the cache
        // (and refreshed in the background when online).
        runtimeCaching: [
          {
            urlPattern: ({ url }) => /\/data\/(books|examples)\//.test(url.pathname),
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "cg-books",
              expiration: { maxEntries: 45 },
            },
          },
        ],
      },
    }),
  ],
  server: { host: true },
  preview: { host: true },
  test: {
    include: ["src/**/*.test.ts", "scripts/**/*.test.ts"],
  },
});
