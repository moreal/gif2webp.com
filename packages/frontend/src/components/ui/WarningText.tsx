import type { ParentProps } from "solid-js";
import { COLORS } from "./colors";

export function WarningText(props: ParentProps) {
	return (
		<p
			style={{
				margin: "8px 0",
				"font-size": "14px",
				color: COLORS.WARNING,
				"text-align": "center",
				display: "flex",
				"align-items": "center",
				"justify-content": "center",
				gap: "4px",
				"flex-wrap": "wrap",
			}}
		>
			{props.children}
		</p>
	);
}
