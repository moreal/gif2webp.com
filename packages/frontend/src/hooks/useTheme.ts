import { useContext } from "solid-js";
import { ThemeContext } from "../contexts/ThemeContext";

/** Throws when used outside a ThemeProvider. */
export const useTheme = () => useContext(ThemeContext);
