import type { ParentProps } from "solid-js";

export function ConversionErrorContainer(props: ParentProps) {
	return (
		<div
			style={{
				"text-align": "center",
				display: "flex",
				"flex-direction": "column",
				gap: "8px",
				width: "100%",
				animation: "shake 0.4s var(--ease-out-quart)",
			}}
		>
			{props.children}
		</div>
	);
}
