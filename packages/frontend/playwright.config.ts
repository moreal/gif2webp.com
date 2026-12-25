import { defineConfig } from "@playwright/test";

const STORYBOOK_PORT = 6007;
const APP_PORT = 6008;

// Vite allows one preview per project unless told otherwise; this runs two.
const servePreview = (outDir: string, port: number) => ({
	command: `yarn vite preview --outDir ${outDir} --host 127.0.0.1 --port ${port} --strictPort --bypass-lock`,
	reuseExistingServer: !process.env.CI,
	url: `http://127.0.0.1:${port}/`,
});

// Compares the built Storybook and the built (prerendered) app with the
// committed baselines. `yarn test:visual` builds both first.
export default defineConfig({
	testDir: "visual",
	outputDir: "node_modules/.tmp/visual-results",
	snapshotPathTemplate:
		"{testDir}/baselines/{testFileName}/{projectName}/{arg}-{platform}{ext}",
	reporter: "list",
	forbidOnly: Boolean(process.env.CI),
	fullyParallel: true,
	expect: {
		toHaveScreenshot: { maxDiffPixels: 0 },
	},
	use: {
		browserName: "chromium",
		colorScheme: "light",
		deviceScaleFactor: 1,
		locale: "en-US",
		contextOptions: { reducedMotion: "reduce" },
	},
	projects: [
		{
			name: "stories-mobile",
			testMatch: "stories.spec.ts",
			use: {
				baseURL: `http://127.0.0.1:${STORYBOOK_PORT}`,
				viewport: { width: 390, height: 844 },
			},
		},
		{
			name: "stories-desktop",
			testMatch: "stories.spec.ts",
			use: {
				baseURL: `http://127.0.0.1:${STORYBOOK_PORT}`,
				viewport: { width: 1280, height: 720 },
			},
		},
		{
			name: "stories-desktop-dark",
			testMatch: "stories.spec.ts",
			use: {
				baseURL: `http://127.0.0.1:${STORYBOOK_PORT}`,
				colorScheme: "dark",
				viewport: { width: 1280, height: 720 },
			},
		},
		{
			name: "app-mobile",
			testIgnore: "stories.spec.ts",
			use: {
				baseURL: `http://127.0.0.1:${APP_PORT}`,
				viewport: { width: 390, height: 844 },
			},
		},
		{
			name: "app-desktop",
			testIgnore: "stories.spec.ts",
			use: {
				baseURL: `http://127.0.0.1:${APP_PORT}`,
				viewport: { width: 1280, height: 720 },
			},
		},
	],
	webServer: [
		servePreview("storybook-static", STORYBOOK_PORT),
		servePreview("dist", APP_PORT),
	],
});
