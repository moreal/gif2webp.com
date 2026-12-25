import { render as renderSolid } from "@solidjs/testing-library";
import type { JSX } from "@solidjs/web";
import type { Language } from "../config/i18n";
import {
	MockLanguageProvider,
	MockThemeProvider,
} from "../__mocks__/mockContexts";

interface RenderOptions {
	language?: Language;
	theme?: "light" | "dark";
}

/**
 * Custom render function that wraps components with necessary providers
 */
export function render(ui: () => JSX.Element, options: RenderOptions = {}) {
	return renderSolid(() => (
		<MockThemeProvider theme={options.theme ?? "light"}>
			<MockLanguageProvider language={options.language ?? "en"}>
				{ui()}
			</MockLanguageProvider>
		</MockThemeProvider>
	));
}

export { screen } from "@solidjs/testing-library";
