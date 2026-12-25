import type { ParentProps } from "solid-js";
import { COLORS } from "./colors";

export type DropzoneTextVariant = "default" | "error" | "loading";

export interface DropzoneTextProps extends ParentProps {
	variant?: DropzoneTextVariant;
}

export function DropzoneText(props: DropzoneTextProps) {
	const isError = () => props.variant === "error";
	const isLoading = () => props.variant === "loading";

	return (
		<p
			style={{
				color: isError()
					? COLORS.ERROR
					: isLoading()
						? COLORS.LOADING
						: "inherit",
				"font-weight": isError() || isLoading() ? "bold" : "normal",
				"font-size": "clamp(14px, 4vw, 16px)",
				"text-align": "center",
				margin: "8px",
			}}
		>
			{props.children}
		</p>
	);
}
