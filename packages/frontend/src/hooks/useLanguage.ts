import { useContext } from "solid-js";
import { LanguageContext } from "../contexts/LanguageContext";

/** Throws when used outside a LanguageProvider. */
export const useLanguage = () => useContext(LanguageContext);
