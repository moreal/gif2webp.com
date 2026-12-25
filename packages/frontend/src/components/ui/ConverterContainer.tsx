import type { ParentProps } from "solid-js";

export function ConverterContainer(props: ParentProps) {
	return (
		<div
			style={{
				padding: "16px",
				"background-color": "rgba(0, 0, 0, 0.1)",
				"border-radius": "8px",
				display: "flex",
				"flex-direction": "column",
				gap: "16px",
				width: "100%",
				"box-sizing": "border-box",
			}}
		>
			{props.children}
		</div>
	);
}
