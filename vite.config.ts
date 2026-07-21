/// <reference types="vitest/config" />
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // Emit to `build/` (not Vite's default `dist/`) so the existing AWS Amplify
    // hosting config and CI keep working unchanged after the CRA -> Vite move.
    outDir: "build",
  },
  server: {
    // Vite's default (5173) avoids clashing with the backend API on :3000.
    port: 5173,
    // Bind to the LAN, not just localhost, so the dev server is reachable
    // from a phone on the same wifi network.
    host: true,
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/setupTests.ts",
    css: true,
  },
})
