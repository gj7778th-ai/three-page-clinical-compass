// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { sheetAssetsPlugin } from "./scripts/sheet-assets.mjs";
import { withdrawnAssetsPlugin } from "./scripts/withdrawn-assets.mjs";
import { examBankAssetsPlugin } from "./scripts/exam-bank-assets.mjs";
import { guideCaptionsAssetsPlugin } from "./scripts/guide-captions-assets.mjs";

export default defineConfig({
  vite: { plugins: [guideCaptionsAssetsPlugin(), sheetAssetsPlugin(), withdrawnAssetsPlugin(), examBankAssetsPlugin()] },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
