import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  plugins: [react()],
  assetsInclude: ["**/*.bin"], // the 3D body behind the digital twin
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    proxy: {
      "/api": {
        target: "https://triksha-backend-f5f0cth4f9c0b8g9.southindia-01.azurewebsites.net",
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
