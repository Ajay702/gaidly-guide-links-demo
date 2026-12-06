import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { guidePages } from "./plugins/guide-pages";

export default defineConfig({
  plugins: [react(), tailwindcss(), guidePages()],
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
});
