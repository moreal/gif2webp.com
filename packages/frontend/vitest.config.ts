import { defineConfig } from "vitest/config";
import solid from "@solidjs/vite-plugin";

export default defineConfig({
	plugins: [solid()],
	test: {
		globals: true,
		include: ["src/**/*.test.{ts,tsx}"],
		environment: "happy-dom",
		setupFiles: ["./src/test/setup.ts"],
		css: true,
		coverage: {
			provider: "v8",
			reporter: ["text", "json", "html"],
			exclude: [
				"node_modules/",
				"src/test/",
				"**/*.stories.tsx",
				"**/*.config.ts",
				"src/vite-env.d.ts",
			],
		},
	},
});
