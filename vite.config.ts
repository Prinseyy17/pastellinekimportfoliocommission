import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" lets the built site run from any sub-folder (routing is hash-based).
export default defineConfig({
  base: "./",
  plugins: [react()],
  server: { port: 4185, strictPort: true },
});
