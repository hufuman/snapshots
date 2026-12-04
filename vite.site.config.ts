import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

// 给 dotapps.dev 构建前端：产物放进主站 dist/snapshots/，Worker 由主站 wrangler.jsonc 打包
export default defineConfig({
	base: "/snapshots/",
	plugins: [react()],
	build: {
		outDir: fileURLToPath(new URL("../site/dist/snapshots", import.meta.url)),
		emptyOutDir: true,
		chunkSizeWarningLimit: 1500,
	},
});
