import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

// Frontend build for dotapps.dev: output goes to the site's dist/snapshots/; the Worker is bundled by the site's wrangler.jsonc
export default defineConfig({
	base: "/snapshots/",
	plugins: [react()],
	build: {
		outDir: fileURLToPath(new URL("../site/dist/snapshots", import.meta.url)),
		emptyOutDir: true,
		chunkSizeWarningLimit: 1500,
	},
});
