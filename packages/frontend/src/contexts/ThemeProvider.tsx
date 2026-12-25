import { createEffect, createMemo, type ParentProps } from "solid-js";
import { usePersistedState } from "../hooks/usePersistedState";
import { useSystemTheme } from "../hooks/useSystemTheme";
import type { Theme } from "../types/theme";
import { ThemeContext } from "./ThemeContext";

const THEME_STORAGE_KEY = "gif2webp-theme";

type RawTheme = Theme | "system";
const isRawTheme = (value: string): value is RawTheme =>
	value === "light" || value === "dark" || value === "system";

const getOppositeTheme = (theme: Theme): Theme =>
	theme === "dark" ? "light" : "dark";

export function ThemeProvider(props: ParentProps) {
	const systemTheme = useSystemTheme();
	const [rawTheme, setRawTheme] = usePersistedState<RawTheme>(
		THEME_STORAGE_KEY,
		"system",
		isRawTheme,
	);

	const themeSource = () => (rawTheme() === "system" ? "system" : "user");
	const theme = createMemo<Theme>(() => {
		const raw = rawTheme();
		return raw === "system" ? systemTheme() : raw;
	});
	const nextTheme = () => getOppositeTheme(theme());

	const toggleTheme = () => {
		// Disable transitions during theme switch to prevent animation flash
		document.body.classList.add("theme-switching");
		setRawTheme(nextTheme());
		// Re-enable transitions after theme is applied
		requestAnimationFrame(() => {
			requestAnimationFrame(() => {
				document.body.classList.remove("theme-switching");
			});
		});
	};

	createEffect(theme, (current) => {
		document.documentElement.setAttribute("data-theme", current);
	});

	return (
		<ThemeContext value={{ theme, themeSource, nextTheme, toggleTheme }}>
			{props.children}
		</ThemeContext>
	);
}
