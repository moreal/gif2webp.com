import { renderToString } from "@solidjs/web";
import { App } from "./App";
import type { Language } from "./config/i18n";

// Executed once at build time (scripts/prerender.mjs) to embed per-language
// markup into dist/index.html, dist/ko/index.html, etc. Never runs in the
// browser or on a server. Nothing in the app loads data while rendering (the
// lazy-loaded AboutModal mounts on its first opening), so one synchronous
// pass produces the whole page.
export function render(language: Language): string {
	// The app's error boundary would turn a failure into an error page, and the
	// build would deploy it. Fail the build instead.
	const errors: unknown[] = [];
	const html = renderToString(() => <App initialLanguage={language} />, {
		onError: (error) => errors.push(error),
	});
	if (errors.length > 0) {
		console.error(...errors);
		throw new Error(`Prerendering "${language}" failed`);
	}
	return html;
}

// Prepares the page for hydration. It must run before the app's own script.
export { generateHydrationScript } from "@solidjs/web";

// Re-exported so scripts/prerender.mjs can reach build-time metadata through
// the SSR bundle it already imports, without a second entry point.
export {
	LANGUAGE_CODES,
	DEFAULT_LANGUAGE,
	languagePath,
} from "./config/i18n";
export {
	DOCUMENT_META,
	renderHeadLines,
	renderNoscriptLines,
	renderSitemap,
} from "./config/documentMeta";
