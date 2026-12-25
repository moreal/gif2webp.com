import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { test as base, expect, type Page } from "@playwright/test";

const require = createRequire(import.meta.url);

export const ANIMATED_GIF = path.resolve(
	import.meta.dirname,
	"../fixtures/animated.gif",
);

// The app loads Noto Sans from Google Fonts. Serving the same families from
// npm keeps the screenshots independent of the network.
const FONT_FAMILIES = {
	"noto-sans": "Noto Sans",
	"noto-sans-kr": "Noto Sans KR",
	"noto-sans-jp": "Noto Sans JP",
	"noto-sans-sc": "Noto Sans SC",
};
const FONT_FILE_ORIGIN = "https://fonts.gstatic.com";

const fontPackageDir = (name: string) =>
	path.dirname(require.resolve(`@fontsource-variable/${name}/package.json`));

const fontFaceCss = Object.entries(FONT_FAMILIES)
	.map(([name, family]) =>
		readFileSync(path.join(fontPackageDir(name), "wght.css"), "utf8")
			.replaceAll(`${family} Variable`, family)
			.replaceAll("url(./files/", `url(${FONT_FILE_ORIGIN}/${name}/files/`),
	)
	.join("\n");

// The pages are cross-origin isolated, so other origins must opt in.
const CROSS_ORIGIN_HEADERS = {
	"access-control-allow-origin": "*",
	"cross-origin-resource-policy": "cross-origin",
};

export const test = base.extend<{ pageProblems: string[] }>({
	// Uncaught errors and console errors, which include hydration mismatches.
	pageProblems: async ({ page }, provide) => {
		const problems: string[] = [];
		page.on("pageerror", (error) => problems.push(String(error)));
		page.on("console", (message) => {
			if (message.type() === "error") problems.push(message.text());
		});
		await provide(problems);
	},
	page: async ({ page }, provide) => {
		await page.route("https://fonts.googleapis.com/**", (route) =>
			route.fulfill({
				body: fontFaceCss,
				contentType: "text/css",
				headers: CROSS_ORIGIN_HEADERS,
			}),
		);
		await page.route(`${FONT_FILE_ORIGIN}/**`, (route) => {
			const [, name, , file] = new URL(route.request().url()).pathname.split(
				"/",
			);
			return route.fulfill({
				path: path.join(fontPackageDir(name), "files", path.basename(file)),
				contentType: "font/woff2",
				headers: CROSS_ORIGIN_HEADERS,
			});
		});
		await page.route("https://www.googletagmanager.com/**", (route) =>
			route.fulfill({
				body: "",
				contentType: "text/javascript",
				headers: CROSS_ORIGIN_HEADERS,
			}),
		);
		await provide(page);
	},
});

export { expect };

/** Waits for the web fonts and images that the current page uses. */
export async function waitForStableAssets(page: Page) {
	await page.evaluate(async () => {
		// Reading layout makes the browser request the fonts for new text.
		document.body.getBoundingClientRect();
		await document.fonts.ready;
		await Promise.all(
			Array.from(document.images, (image) => image.decode().catch(() => {})),
		);
		// The font of a <button> is a system font, so a page may use no web font.
		const faces = Array.from(document.fonts);
		if (
			!faces.some((face) => face.family.includes("Noto Sans")) ||
			faces.some((face) => face.status === "error")
		) {
			throw new Error("Visual tests could not load the Noto Sans web font.");
		}
	});
}

export async function expectScreenshot(page: Page, name: string) {
	await waitForStableAssets(page);
	await expect(page).toHaveScreenshot(`${name}.png`);
}

/** Replaces the conversion worker with one that answers only when told to. */
export async function stubConversionWorker(page: Page) {
	await page.addInitScript(() => {
		const workers: StubWorker[] = [];

		class StubWorker {
			received = 0;
			terminated = false;
			onmessage: ((event: { data: unknown }) => void) | null = null;
			onerror: ((event: unknown) => void) | null = null;
			constructor() {
				workers.push(this);
			}
			postMessage() {
				this.received += 1;
			}
			terminate() {
				this.terminated = true;
			}
		}

		Object.assign(window, { Worker: StubWorker, stubWorkers: workers });
	});
}

type WorkerMessage =
	| { type: "success"; byteLength: number }
	| { type: "error"; error: string };

export async function answerFromWorker(
	page: Page,
	index: number,
	message: WorkerMessage,
) {
	await page.evaluate(
		([workerIndex, reply]) => {
			const { stubWorkers } = window as unknown as {
				stubWorkers: { onmessage(event: { data: unknown }): void }[];
			};
			stubWorkers[workerIndex].onmessage({
				data:
					reply.type === "success"
						? { type: "success", data: new Uint8Array(reply.byteLength) }
						: reply,
			});
		},
		[index, message] as const,
	);
}

export async function getWorkers(page: Page) {
	return page.evaluate(() =>
		(
			window as unknown as {
				stubWorkers: { received: number; terminated: boolean }[];
			}
		).stubWorkers.map(({ received, terminated }) => ({ received, terminated })),
	);
}
