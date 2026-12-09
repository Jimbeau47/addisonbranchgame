// Bundles the game's logic into one script for the tvOS app's JavaScriptCore.
// Run from the repo root: npx vite build --config tvos/core/vite.config.js
import path from "path";
import { defineConfig } from "vite";

export default defineConfig({
  publicDir: false,
  resolve: { alias: { "@": path.resolve(__dirname, "../../src") } },
  build: {
    outDir: path.resolve(__dirname, "../AddisonBranchTV/Resources"),
    emptyOutDir: false,
    minify: false,
    lib: { entry: path.resolve(__dirname, "entry.js"), name: "AB", formats: ["iife"], fileName: () => "core.js" }
  }
});
