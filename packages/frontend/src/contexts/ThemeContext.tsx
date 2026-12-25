import { type Accessor, createContext } from "solid-js";
import type { Theme } from "../types/theme";

export type ThemeSource = "user" | "system";

interface ThemeContextType {
	theme: Accessor<Theme>;
	themeSource: Accessor<ThemeSource>;
	nextTheme: Accessor<Theme>;
	toggleTheme: () => void;
}

export const ThemeContext = createContext<ThemeContextType>();
