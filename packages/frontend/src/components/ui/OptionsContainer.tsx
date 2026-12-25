import type { ParentProps } from "solid-js";

export function OptionsContainer(props: ParentProps) {
	return (
		<div
			style={{
				display: "flex",
				"align-items": "center",
				gap: "16px",
				"margin-bottom": "12px",
				"font-size": "14px",
				"flex-wrap": "wrap",
				"justify-content": "center",
				width: "100%",
			}}
		>
			{props.children}
		</div>
	);
}
