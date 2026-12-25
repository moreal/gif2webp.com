import type { ParentProps } from "solid-js";

export function PreviewContainer(props: ParentProps) {
	return (
		<div
			style={{
				display: "inline-block",
				position: "relative",
				margin: "0.5rem",
				padding: "8px",
				"border-radius": "4px",
				"background-color": "var(--bg-secondary)",
				"max-width": "100%",
				animation:
					"fadeScaleIn var(--animation-duration-normal) var(--ease-out-quart)",
			}}
		>
			{props.children}
		</div>
	);
}
