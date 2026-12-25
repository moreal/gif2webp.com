import { createEffect, type ParentProps } from "solid-js";
import { LanguageContext } from "../contexts/LanguageContext";
import { ThemeContext, type ThemeSource } from "../contexts/ThemeContext";
import type { Theme } from "../types/theme";
import type { Language } from "../config/i18n";
import { getTranslation } from "../config/translations";

export interface MockThemeProviderProps extends ParentProps {
	theme?: Theme;
	themeSource?: ThemeSource;
}

/**
 * MockThemeProvider - Story별로 특정 테마 상태를 제공
 *
 * @param theme - 'light' | 'dark'
 * @param themeSource - 'user' | 'system'
 */
export function MockThemeProvider(props: MockThemeProviderProps) {
	const theme = () => props.theme ?? "light";

	// 테마 변경 시 data-theme 속성 업데이트
	createEffect(theme, (current) => {
		document.documentElement.setAttribute("data-theme", current);
	});

	return (
		<ThemeContext
			value={{
				theme,
				themeSource: () => props.themeSource ?? "user",
				nextTheme: () => (theme() === "dark" ? "light" : "dark"),
				toggleTheme: () => console.log("Theme toggled in story (mock)"),
			}}
		>
			{props.children}
		</ThemeContext>
	);
}

/**
 * MockLanguageProvider - Story별로 특정 언어를 제공
 *
 * @param language - Language
 */
export function MockLanguageProvider(
	props: ParentProps<{ language?: Language }>,
) {
	const language = () => props.language ?? "en";

	return (
		<LanguageContext
			value={{
				language,
				setLanguage: (lang) =>
					console.log("Language changed in story (mock):", lang),
				t: (key, values) => getTranslation(language(), key, values),
			}}
		>
			{props.children}
		</LanguageContext>
	);
}
