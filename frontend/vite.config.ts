import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
    },
  },
  plugins: [tailwindcss(), !process.env.VITEST && reactRouter()],
  optimizeDeps: {
    entries: ["src/**/*.tsx"],
  },
});
