import type { ParentProps } from "solid-js";

export function FileName(props: ParentProps) {
	return (
		<p
			style={{
				margin: 0,
				"font-size": "14px",
				"text-align": "center",
				color: "var(--text-secondary)",
				"max-width": "100%",
			}}
		>
			{props.children}
		</p>
	);
}
