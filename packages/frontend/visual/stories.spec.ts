import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import {
	ANIMATED_GIF,
	expectScreenshot,
	stubConversionWorker,
	test,
} from "./support/test";

const STORY_INDEX = path.resolve(
	import.meta.dirname,
	"../storybook-static/index.json",
);

for (const storyId of readStoryIds()) {
	test(`${storyId} looks the same`, async ({ page }) => {
		// Stories convert a 12 MB animation for real, which never looks the same
		// twice. Hold them at "converting" with a small, still picture.
		await stubConversionWorker(page);
		await page.route("**/cats_move*.gif", (route) =>
			route.fulfill({ path: ANIMATED_GIF, contentType: "image/gif" }),
		);

		await page.goto(`/iframe.html?id=${storyId}&viewMode=story`);
		await page.waitForFunction(isStoryRendered);

		await expectScreenshot(page, storyId);
	});
}

function isStoryRendered(): boolean {
	const { __STORYBOOK_PREVIEW__: preview } = window as unknown as {
		__STORYBOOK_PREVIEW__?: { currentRender?: { phase?: string } };
	};
	return ["completed", "finished"].includes(
		preview?.currentRender?.phase ?? "",
	);
}

function readStoryIds(): string[] {
	if (!existsSync(STORY_INDEX)) {
		throw new Error("Build Storybook before running the visual tests.");
	}
	const { entries } = JSON.parse(readFileSync(STORY_INDEX, "utf8")) as {
		entries: Record<string, { id: string; type: string }>;
	};
	return Object.values(entries)
		.filter((entry) => entry.type === "story")
		.map((entry) => entry.id);
}
