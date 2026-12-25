import { createEffect, createSignal } from "solid-js";
import { useTheme } from "../hooks/useTheme";
import { ui } from "../config/ui";

export function ThemeToggle() {
	const { theme, themeSource, nextTheme, toggleTheme } = useTheme();
	const [isAnimating, setIsAnimating] = createSignal(false);

	const handleClick = () => {
		setIsAnimating(true);
		toggleTheme();
	};

	createEffect(isAnimating, (animating) => {
		if (!animating) return;
		const timer = setTimeout(() => setIsAnimating(false), 300);
		return () => clearTimeout(timer);
	});

	return (
		<button
			onClick={handleClick}
			style={{
				background: "none",
				border: "none",
				padding: "8px",
				color: "inherit",
				cursor: "pointer",
				opacity: ui.INTERACTIVE_ELEMENT_OPACITY,
				transition:
					"opacity var(--animation-duration-normal) var(--ease-out-quart)",
				display: "flex",
				"align-items": "center",
				"justify-content": "center",
				gap: "4px",
				"min-width": "44px",
				"min-height": "44px",
				"touch-action": "manipulation",
				"font-size": "inherit",
			}}
			aria-label={`Switch to ${nextTheme()} theme`}
		>
			<span
				style={{
					display: "inline-block",
					transition:
						"transform var(--animation-duration-normal) var(--ease-out-quart)",
					transform: isAnimating() ? "rotate(180deg)" : "rotate(0deg)",
				}}
			>
				{theme() === "dark" ? "🌙" : "☀️"}
			</span>
			{themeSource() === "system" ? " (System)" : null}
		</button>
	);
}
