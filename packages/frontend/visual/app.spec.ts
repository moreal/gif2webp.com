import { readFile, truncate, writeFile } from "node:fs/promises";
import type { Page } from "@playwright/test";
import {
	ANIMATED_GIF,
	answerFromWorker,
	expect,
	expectScreenshot,
	getWorkers,
	stubConversionWorker,
	test,
} from "./support/test";

const LANGUAGE_PATHS = {
	en: "/",
	ko: "/ko/",
	ja: "/ja/",
	de: "/de/",
	zh: "/zh/",
};

const languageMenu = (page: Page) => page.locator("details.language-select");
const dropzone = (page: Page) => page.locator('main [role="presentation"]');
const fileInput = (page: Page) => page.locator('input[type="file"]');

/** Opens a prerendered page and waits until the app has taken it over. */
async function openApp(page: Page, path = "/") {
	await page.goto(path, { waitUntil: "load" });
	await page.waitForFunction(
		() => localStorage.getItem("gif2webp-theme") !== null,
	);
}

async function upload(page: Page, ...names: string[]) {
	const buffer = await readFile(ANIMATED_GIF);
	await fileInput(page).setInputFiles(
		names.map((name) => ({ name, mimeType: "image/gif", buffer })),
	);
	await expect(page.locator("main img")).toHaveCount(names.length);
}

test.describe("pages", () => {
	for (const [language, path] of Object.entries(LANGUAGE_PATHS)) {
		for (const colorScheme of ["light", "dark"] as const) {
			test(`${language} page, ${colorScheme}`, async ({
				page,
				pageProblems,
			}) => {
				await page.emulateMedia({ colorScheme });
				await openApp(page, path);

				await expect(page.locator("html")).toHaveAttribute("lang", language);
				await expect(page.locator("html")).toHaveAttribute(
					"data-theme",
					colorScheme,
				);
				await expectScreenshot(page, `page-${language}-${colorScheme}`);
				expect(pageProblems).toEqual([]);
			});
		}
	}

	test.describe("before the app starts", () => {
		for (const [language, path] of Object.entries(LANGUAGE_PATHS)) {
			test(`${language} page shows its prerendered content`, async ({
				page,
			}) => {
				await page.route("**/assets/*.js", (route) => route.abort());
				await page.goto(path);

				await expect(page.locator("h1")).toBeVisible();
				await expectScreenshot(page, `prerendered-${language}`);
			});
		}
	});

	test("the app keeps the prerendered elements when it starts", async ({
		page,
	}) => {
		await page.addInitScript(() => {
			new MutationObserver((_, observer) => {
				const footer = document.querySelector("footer details nav a");
				if (!footer) return;
				observer.disconnect();
				Object.assign(window, {
					prerendered: [
						"h1",
						"main input",
						"footer button",
						"footer nav a",
					].map((selector) => [selector, document.querySelector(selector)]),
				});
			}).observe(document, { childList: true, subtree: true });
		});
		await openApp(page);

		const replaced = await page.evaluate(() =>
			(
				window as unknown as { prerendered: [string, Element | null][] }
			).prerendered
				.filter(
					([selector, element]) =>
						element === null || element !== document.querySelector(selector),
				)
				.map(([selector]) => selector),
		);
		expect(replaced).toEqual([]);
	});
});

test.describe("theme", () => {
	test("toggles, survives a reload, and ignores the system from then on", async ({
		page,
	}) => {
		await openApp(page);
		await page.getByRole("button", { name: "Switch to dark theme" }).click();

		await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
		await expect
			.poll(() => page.evaluate(() => localStorage.getItem("gif2webp-theme")))
			.toBe("dark");
		await page.mouse.move(0, 0);
		// Lets the 300 ms icon spin end.
		await expect(
			page
				.getByRole("button", { name: "Switch to light theme" })
				.locator("span"),
		).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
		await expectScreenshot(page, "theme-toggled-dark");

		await page.reload();
		await expect(
			page.getByRole("button", { name: "Switch to light theme" }),
		).toHaveText("🌙");
		await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
	});

	test("follows the system while no theme is chosen", async ({ page }) => {
		await openApp(page);
		await page.emulateMedia({ colorScheme: "dark" });

		await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
		await expect(
			page.getByRole("button", { name: "Switch to light theme" }),
		).toHaveText("🌙 (System)");
	});

	test("follows a change made in another tab", async ({ page, context }) => {
		await openApp(page);
		const otherTab = await context.newPage();
		await otherTab.goto("/robots.txt");
		await otherTab.evaluate(() =>
			localStorage.setItem("gif2webp-theme", "dark"),
		);

		await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
	});
});

test.describe("language", () => {
	test("menu opens, and closes with Escape or a click outside", async ({
		page,
	}) => {
		await openApp(page);
		const summary = languageMenu(page).locator("summary");

		await summary.click();
		await page.mouse.move(0, 0);
		await expectScreenshot(page, "language-menu-open");

		await page.keyboard.press("Escape");
		await expect(languageMenu(page)).not.toHaveAttribute("open");
		await expect(summary).toBeFocused();

		await summary.click();
		await expect(languageMenu(page)).toHaveAttribute("open");
		await page.locator("h1").click();
		await expect(languageMenu(page)).not.toHaveAttribute("open");
	});

	test("switching keeps the uploaded files and follows the history", async ({
		page,
	}) => {
		await stubConversionWorker(page);
		await openApp(page);
		await upload(page, "cat.gif");

		await languageMenu(page).locator("summary").click();
		await languageMenu(page).getByRole("link", { name: "한국어" }).click();
		await page.mouse.move(0, 0);

		await expect(page).toHaveURL(/\/ko\/$/);
		await expect(page).toHaveTitle(/GIF/);
		await expect(page.locator("html")).toHaveAttribute("lang", "ko");
		await expect(languageMenu(page)).not.toHaveAttribute("open");
		await expect(
			languageMenu(page).locator('[aria-current="page"]'),
		).toHaveText("한국어");
		await expectScreenshot(page, "language-switched-with-file");
		expect(await getWorkers(page)).toHaveLength(1);

		await page.goBack();
		await expect(page.locator("html")).toHaveAttribute("lang", "en");
		await expect(page.locator("h1")).toContainText("Convert your GIF");
		await expect(page.locator("main img")).toHaveCount(1);
	});

	test("a saved language redirects the default page", async ({ page }) => {
		await openApp(page);
		await page.evaluate(() => localStorage.setItem("gif2webp-language", "de"));
		await page.goto("/");

		await expect(page).toHaveURL(/\/de\/$/);
	});
});

test.describe("about dialog", () => {
	for (const [language, name] of [
		["en", "About"],
		["ko", "소개"],
	] as const) {
		for (const colorScheme of ["light", "dark"] as const) {
			test(`${language}, ${colorScheme}`, async ({ page }) => {
				await page.emulateMedia({ colorScheme });
				await openApp(page, LANGUAGE_PATHS[language]);
				await page.getByRole("button", { name }).click();
				await page.mouse.move(0, 0);

				await expect(page.getByRole("dialog")).toBeVisible();
				await expectScreenshot(page, `about-${language}-${colorScheme}`);
			});
		}
	}

	test("is labelled, holds the focus, and gives it back", async ({ page }) => {
		await openApp(page);
		const aboutButton = page.getByRole("button", { name: "About" });
		await aboutButton.focus();
		await page.keyboard.press("Enter");

		const dialog = page.getByRole("dialog", { name: /about/i });
		await expect(dialog).toHaveAccessibleDescription(/.+/);
		const closeButton = dialog.getByRole("button");
		await expect(closeButton).toBeFocused();
		await expectScreenshot(page, "about-keyboard-focus");
		await page.keyboard.press("Tab");
		await page.keyboard.press("Tab");
		expect(
			await page.evaluate(() =>
				document.querySelector("#root")?.contains(document.activeElement),
			),
		).toBe(false);

		await page.keyboard.press("Escape");
		await expect(page.getByRole("dialog")).toHaveCount(0);
		await expect(aboutButton).toBeFocused();
	});

	test("closes with the close button and with a click outside", async ({
		page,
	}) => {
		await openApp(page);
		const dialog = page.getByRole("dialog");

		await page.getByRole("button", { name: "About" }).click();
		await dialog.getByRole("button").click();
		await expect(dialog).toHaveCount(0);

		await page.getByRole("button", { name: "About" }).click();
		await expect(dialog).toBeVisible();
		// The dialog starts listening for outside clicks a tick after it opens.
		await page.waitForTimeout(100);
		await page.mouse.click(5, 5);
		await expect(dialog).toHaveCount(0);
		await page.mouse.move(0, 0);
		await expectScreenshot(page, "about-closed");
	});

	test.describe("with motion", () => {
		test.use({ contextOptions: { reducedMotion: "no-preference" } });

		test("fades in and out", async ({ page }) => {
			await openApp(page);
			await page.evaluate(() => {
				const animations: string[] = [];
				Object.assign(window, { animations });
				document.addEventListener("animationstart", (event) =>
					animations.push(event.animationName),
				);
			});
			await page.getByRole("button", { name: "About" }).click();
			await expect(page.getByRole("dialog")).toBeVisible();
			await page.waitForTimeout(300);
			await page.keyboard.press("Escape");
			await expect(page.getByRole("dialog")).toHaveCount(0);

			const animations = await page.evaluate(
				() => (window as unknown as { animations: string[] }).animations,
			);
			expect([...new Set(animations)].sort()).toEqual([
				"backdropFadeIn",
				"backdropFadeOut",
				"modalFadeIn",
				"modalFadeOut",
			]);
		});
	});
});

test.describe("dropzone", () => {
	test("shows keyboard focus", async ({ page }) => {
		await openApp(page);
		await page.keyboard.press("Tab");

		await expect(dropzone(page)).toBeFocused();
		await expectScreenshot(page, "dropzone-focus");
	});

	for (const trigger of ["click", "Enter", "Space"]) {
		test(`opens the file picker with ${trigger}`, async ({ page }) => {
			await stubConversionWorker(page);
			await page.addInitScript(() => {
				const pickerCalls: unknown[] = [];
				Object.assign(window, {
					pickerCalls,
					showOpenFilePicker: async (options: unknown) => {
						pickerCalls.push(options);
						const file = new File(["GIF89a"], "picked.gif", {
							type: "image/gif",
						});
						return [{ kind: "file", getFile: async () => file }];
					},
				});
			});
			await openApp(page);

			if (trigger === "click") await dropzone(page).click();
			else {
				await dropzone(page).focus();
				await page.keyboard.press(trigger);
			}

			await expect(page.getByText("picked.gif")).toBeVisible();
			expect(
				await page.evaluate(
					() => (window as unknown as { pickerCalls: unknown[] }).pickerCalls,
				),
			).toEqual([
				{
					multiple: true,
					types: [{ description: "Files", accept: { "image/gif": [".gif"] } }],
				},
			]);
		});
	}

	test("opens the file input where the picker API is missing", async ({
		page,
	}) => {
		await page.addInitScript(() => {
			delete (window as { showOpenFilePicker?: unknown }).showOpenFilePicker;
		});
		await openApp(page);
		const chooserPromise = page.waitForEvent("filechooser");
		await dropzone(page).click();

		expect((await chooserPromise).isMultiple()).toBe(true);
	});

	test("reacts to files dragged over it and accepts a drop", async ({
		page,
	}) => {
		await stubConversionWorker(page);
		await openApp(page);
		const gif = (await readFile(ANIMATED_GIF)).toString("base64");
		const dataTransfer = await page.evaluateHandle((base64) => {
			const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
			const transfer = new DataTransfer();
			transfer.items.add(
				new File([bytes], "dropped.gif", { type: "image/gif" }),
			);
			return transfer;
		}, gif);

		await dropzone(page).dispatchEvent("dragenter", { dataTransfer });
		await expect(dropzone(page)).toHaveCSS(
			"box-shadow",
			"rgba(100, 100, 255, 0.3) 0px 0px 20px 0px",
		);
		await expectScreenshot(page, "dropzone-drag-active");

		// Moving on to the text inside must not end the drag.
		const text = dropzone(page).locator("p");
		await text.dispatchEvent("dragenter", { dataTransfer });
		await dropzone(page).dispatchEvent("dragleave", { dataTransfer });
		await expect(dropzone(page)).not.toHaveCSS("box-shadow", "none");
		await text.dispatchEvent("dragleave", { dataTransfer });
		await expect(dropzone(page)).toHaveCSS("box-shadow", "none");

		await dropzone(page).dispatchEvent("dragenter", { dataTransfer });
		await dropzone(page).dispatchEvent("drop", { dataTransfer });
		await expect(page.getByText("dropped.gif")).toBeVisible();
		await expect(dropzone(page)).toHaveCSS("box-shadow", "none");
	});

	test("ignores a drop next to it", async ({ page }) => {
		await openApp(page);
		const prevented = await page.evaluate(() => {
			const event = new DragEvent("drop", {
				bubbles: true,
				cancelable: true,
				dataTransfer: new DataTransfer(),
			});
			document.querySelector("h1")?.dispatchEvent(event);
			return event.defaultPrevented;
		});

		expect(prevented).toBe(true);
	});

	test("rejects files that are not GIFs", async ({ page }) => {
		await openApp(page);
		await fileInput(page).setInputFiles({
			name: "photo.png",
			mimeType: "image/png",
			buffer: Buffer.from("png"),
		});

		await expect(dropzone(page).locator("p")).toHaveCSS(
			"color",
			"rgb(255, 68, 68)",
		);
		await expectScreenshot(page, "dropzone-type-error");
		await expect(page.locator("main img")).toHaveCount(0);
	});

	test("rejects files over 200 MB", async ({ page }, testInfo) => {
		await openApp(page);
		const hugeFile = testInfo.outputPath("huge.gif");
		await writeFile(hugeFile, "");
		await truncate(hugeFile, 200 * 1024 * 1024 + 1);
		await fileInput(page).setInputFiles(hugeFile);

		await expect(dropzone(page).locator("p")).toContainText("200");
		await expectScreenshot(page, "dropzone-size-error");
	});

	test("shows that files are being read", async ({ page }) => {
		await page.addInitScript(() => {
			FileReader.prototype.readAsArrayBuffer = () => {};
		});
		await openApp(page);
		await fileInput(page).setInputFiles(ANIMATED_GIF);

		await expect(dropzone(page).locator("p")).toHaveCSS(
			"color",
			"rgb(136, 136, 136)",
		);
		await expectScreenshot(page, "dropzone-processing");
	});

	test("shows a read failure", async ({ page }) => {
		await page.addInitScript(() => {
			FileReader.prototype.readAsArrayBuffer = function () {
				setTimeout(() => this.onerror?.(new ProgressEvent("error") as never));
			};
		});
		await openApp(page);
		await fileInput(page).setInputFiles(ANIMATED_GIF);

		await expect(dropzone(page).locator("p")).toHaveCSS(
			"color",
			"rgb(255, 68, 68)",
		);
		await expectScreenshot(page, "dropzone-read-error");
	});
});

test.describe("conversion", () => {
	test("goes from converting to a download", async ({ page }) => {
		await stubConversionWorker(page);
		await openApp(page);
		await upload(page, "cat.gif", "a-very-long-file-name.gif", "dog.gif");
		await expect(page.getByText("Converting...")).toHaveCount(3);
		await expectScreenshot(page, "files-converting");

		await answerFromWorker(page, 0, { type: "success", byteLength: 400 });
		await answerFromWorker(page, 1, { type: "error", error: "Out of memory" });
		await expect(page.getByRole("button", { name: "Retry" })).toBeVisible();
		await expectScreenshot(page, "files-converted-and-failed");

		await page.getByRole("button", { name: "Download WebP" }).hover();
		await expectScreenshot(page, "download-hover");
		const downloadPromise = page.waitForEvent("download");
		await page.getByRole("button", { name: "Download WebP" }).click();
		expect((await downloadPromise).suggestedFilename()).toBe("cat.webp");
	});

	test("retries after a failure", async ({ page }) => {
		await stubConversionWorker(page);
		await openApp(page);
		await upload(page, "cat.gif");
		await answerFromWorker(page, 0, { type: "error", error: "Out of memory" });
		await page.getByRole("button", { name: "Retry" }).click();

		await expect(page.getByText("Converting...")).toBeVisible();
		expect(await getWorkers(page)).toEqual([
			{ received: 2, terminated: false },
		]);
	});

	test("deletes the last file and stops its worker", async ({ page }) => {
		await stubConversionWorker(page);
		await openApp(page);
		await upload(page, "cat.gif", "dog.gif");
		const deleteButton = page
			.getByRole("button", { name: "Delete image" })
			.last();
		await deleteButton.hover();
		await expectScreenshot(page, "delete-hover");
		await deleteButton.click();
		await page.mouse.move(0, 0);

		await expect(page.getByText("dog.gif")).toHaveCount(0);
		await expectScreenshot(page, "file-deleted");
		expect(await getWorkers(page)).toEqual([
			{ received: 1, terminated: false },
			{ received: 1, terminated: true },
		]);
	});

	test("deleting a file keeps the results of the files after it", async ({
		page,
	}) => {
		await stubConversionWorker(page);
		await openApp(page);
		await upload(page, "same.gif", "same.gif", "dog.gif");
		await answerFromWorker(page, 1, { type: "success", byteLength: 400 });
		await answerFromWorker(page, 2, { type: "success", byteLength: 300 });
		await page.getByRole("button", { name: "Delete image" }).first().click();

		await expect(page.locator("main img")).toHaveCount(2);
		await expect(
			page.getByRole("button", { name: "Download WebP" }),
		).toHaveCount(2);
		expect(await getWorkers(page)).toEqual([
			{ received: 1, terminated: true },
			{ received: 1, terminated: false },
			{ received: 1, terminated: false },
		]);
	});

	test("reports a picture that cannot be shown", async ({ page }) => {
		await stubConversionWorker(page);
		await openApp(page);
		await fileInput(page).setInputFiles({
			name: "broken.gif",
			mimeType: "image/gif",
			buffer: Buffer.from("not a gif"),
		});

		await expect(page.getByText("Failed to load image preview")).toBeVisible();
		await expectScreenshot(page, "preview-error");
	});

	test("converts a real GIF into an animated WebP", async ({
		page,
		pageProblems,
	}) => {
		await openApp(page);
		await upload(page, "cat.gif");
		const downloadButton = page.getByRole("button", { name: "Download WebP" });
		await expect(downloadButton).toBeVisible({ timeout: 30_000 });
		await expectScreenshot(page, "real-conversion");

		const downloadPromise = page.waitForEvent("download");
		await downloadButton.click();
		const webp = await readFile(await (await downloadPromise).path());
		expect(webp.toString("latin1", 0, 4)).toBe("RIFF");
		expect(webp.toString("latin1", 8, 12)).toBe("WEBP");
		expect(webp.includes("ANIM")).toBe(true);
		expect(pageProblems).toEqual([]);
	});
});
