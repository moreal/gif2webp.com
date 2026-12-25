import {
	createEffect,
	createSignal,
	onSettled,
	type ParentProps,
} from "solid-js";
import {
	type Language,
	DEFAULT_LANGUAGE,
	languagePath,
	languageFromPathname,
} from "../config/i18n";
import { getTranslation, type TranslationValues } from "../config/translations";
import { LanguageContext } from "./LanguageContext";

// Also read by the preference-redirect inline script in index.html — keep in sync.
const LANGUAGE_STORAGE_KEY = "gif2webp-language";

export function LanguageProvider(
	props: ParentProps<{ initialLanguage?: Language }>,
) {
	// Each language lives at its own URL (/ for English, /ko/ for Korean), so
	// the language is fixed by the page being served; initialLanguage must match
	// that page for hydration. Browser-language detection happens before paint
	// via the inline script in index.html, not here.
	const [language, setLanguageState] = createSignal<Language>(
		() => props.initialLanguage ?? DEFAULT_LANGUAGE,
	);

	// Switching stays client-side (pushState) so in-progress state such as the
	// uploaded file list survives; the URL change keeps reloads and shared
	// links on the right language version.
	const setLanguage = (lang: Language) => {
		setLanguageState(lang);
		try {
			localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
		} catch {
			// the preference just won't be remembered
		}
		const path = languagePath(lang);
		if (window.location.pathname !== path) {
			window.history.pushState(null, "", path);
		}
	};

	onSettled(() => {
		const handlePopState = () => {
			setLanguageState(languageFromPathname(window.location.pathname));
		};
		window.addEventListener("popstate", handlePopState);
		return () => window.removeEventListener("popstate", handlePopState);
	});

	createEffect(language, (current) => {
		document.documentElement.lang = current;
		document.title = getTranslation(current, "meta.title");
	});

	const t = (key: string, values?: TranslationValues) =>
		getTranslation(language(), key, values);

	return (
		<LanguageContext value={{ language, setLanguage, t }}>
			{props.children}
		</LanguageContext>
	);
}
