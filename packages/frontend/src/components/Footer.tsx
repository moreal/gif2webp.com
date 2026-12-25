import { createSignal, lazy, Loading, onSettled, Show } from "solid-js";
import { ThemeToggle } from "./ThemeToggle";
import { LanguageSelect } from "./LanguageSelect";
import { useLanguage } from "../hooks/useLanguage";

const AboutModal = lazy(() => import("./AboutModal"));

export function Footer() {
	const [isAboutOpen, setIsAboutOpen] = createSignal(false);
	const [wasAboutOpened, setWasAboutOpened] = createSignal(false);
	const { t } = useLanguage();

	// The dialog is not part of the prerendered page. Fetching it once the page
	// has started lets the first click open it right away.
	onSettled(() => {
		void AboutModal.preload();
	});

	const openAbout = () => {
		setWasAboutOpened(true);
		setIsAboutOpen(true);
	};

	return (
		<footer
			style={{
				padding: "1rem 10px",
				"border-top": "1px solid var(--border-color)",
				display: "flex",
				"flex-direction": "row",
				"flex-wrap": "wrap",
				"align-items": "center",
				"justify-content": "center",
				gap: "1rem",
				"font-size": "0.9rem",
				"margin-top": "auto",
			}}
		>
			<button
				onClick={openAbout}
				class="footer-link"
				style={{
					background: "none",
					border: "none",
					padding: "8px",
					color: "inherit",
					cursor: "pointer",
					"font-size": "inherit",
					"touch-action": "manipulation",
					"min-height": "44px",
					"min-width": "44px",
					display: "flex",
					"align-items": "center",
					"justify-content": "center",
				}}
			>
				{t("footer.about")}
			</button>
			<a
				href="https://github.com/moreal/gif2webp.com"
				target="_blank"
				rel="noopener noreferrer"
				class="footer-link"
				style={{
					color: "inherit",
					"text-decoration": "none",
					padding: "8px",
					"font-weight": "400",
					"min-height": "44px",
					display: "flex",
					"align-items": "center",
				}}
			>
				{t("footer.sourceCode")}
			</a>
			<ThemeToggle />
			<LanguageSelect />
			<Show when={wasAboutOpened()}>
				<Loading>
					<AboutModal
						isOpen={isAboutOpen()}
						onClose={() => setIsAboutOpen(false)}
					/>
				</Loading>
			</Show>
		</footer>
	);
}
