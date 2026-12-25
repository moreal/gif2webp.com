import type { ParentProps } from "solid-js";

export function Container(props: ParentProps) {
	return (
		<div
			style={{
				display: "flex",
				"flex-direction": "column",
				"align-items": "center",
				width: "100%",
			}}
		>
			{props.children}
		</div>
	);
}
