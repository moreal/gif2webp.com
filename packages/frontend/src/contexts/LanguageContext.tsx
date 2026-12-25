import { type Accessor, createContext } from "solid-js";
import type { Language } from "../config/i18n";
import type { TranslationValues } from "../config/translations";

interface LanguageContextType {
	language: Accessor<Language>;
	setLanguage: (lang: Language) => void;
	/** Tracks the language: text updates when it is read in JSX or a memo. */
	t: (key: string, values?: TranslationValues) => string;
}

export const LanguageContext = createContext<LanguageContextType>();
