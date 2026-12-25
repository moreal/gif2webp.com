import type { ParentProps } from "solid-js";

export function FileListContainer(props: ParentProps) {
	return (
		<div
			style={{
				"margin-top": "2rem",
				display: "flex",
				"flex-wrap": "wrap",
				gap: "16px",
				"justify-content": "center",
				"max-height": "100%",
				width: "100%",
				padding: "0 10px",
				"box-sizing": "border-box",
			}}
		>
			{props.children}
		</div>
	);
}
