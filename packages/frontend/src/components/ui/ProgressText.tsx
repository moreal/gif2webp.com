import type { ParentProps } from "solid-js";

export function ProgressText(props: ParentProps) {
	return (
		<p
			style={{
				margin: "8px 0",
				"font-size": "14px",
				color: "var(--text-secondary)",
				"text-align": "center",
			}}
		>
			{props.children}
		</p>
	);
}
