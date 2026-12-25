import type { ComponentProps } from "@solidjs/web";
import { omit } from "solid-js";

export interface DropzoneContainerProps extends ComponentProps<"div"> {
	isDragActive?: boolean;
	isFocused?: boolean;
}

export function DropzoneContainer(props: DropzoneContainerProps) {
	const rest = omit(props, "children", "isDragActive", "isFocused");

	return (
		<div
			{...rest}
			style={{
				"border-color": "var(--text-primary)",
				"border-style": "dashed",
				"border-spacing": "8px",
				"border-width": "5px",
				width: "calc(100% - 32px)",
				"max-width": "500px",
				"min-width": "250px",
				"font-weight": "bold",
				padding: "16px",
				display: "flex",
				"align-items": "center",
				"justify-content": "center",
				"min-height": "5vh",
				cursor: "pointer",
				transition:
					"transform var(--animation-duration-fast) var(--ease-out-quart), border-color var(--animation-duration-fast) var(--ease-out-quart), box-shadow var(--animation-duration-fast) var(--ease-out-quart), outline var(--animation-duration-fast) var(--ease-out-quart)",
				transform: props.isDragActive ? "scale(1.01)" : "scale(1)",
				"box-shadow": props.isDragActive
					? "0 0 20px rgba(100, 100, 255, 0.3)"
					: "none",
				outline: props.isFocused ? "2px solid var(--link-color)" : "none",
				"outline-offset": props.isFocused ? "2px" : "0",
			}}
		>
			{props.children}
		</div>
	);
}
