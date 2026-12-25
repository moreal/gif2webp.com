import type { ParentProps } from "solid-js";
import { COLORS } from "./colors";

export function ErrorText(props: ParentProps) {
	return (
		<p
			style={{
				margin: 0,
				color: COLORS.ERROR,
				"font-size": "14px",
				"text-align": "center",
				padding: "8px",
			}}
		>
			{props.children}
		</p>
	);
}
