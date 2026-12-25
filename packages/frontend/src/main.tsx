import { hydrate, render } from "@solidjs/web";
import { App } from "./App";
import { languageFromPathname } from "./config/i18n";
import "./index.css";

const container = document.getElementById("root")!;
const initialLanguage = languageFromPathname(window.location.pathname);

// Production builds ship prerendered markup inside #root (scripts/prerender.mjs),
// which must be hydrated; in dev the container is empty and rendered from scratch.
const start = container.firstChild ? hydrate : render;
start(() => <App initialLanguage={initialLanguage} />, container);
