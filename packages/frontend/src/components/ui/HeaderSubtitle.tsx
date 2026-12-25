import type { ParentProps } from "solid-js";

export function HeaderSubtitle(props: ParentProps) {
	return (
		<p
			style={{
				"font-weight": 200,
				"font-size": "clamp(16px, 5vw, 20px)",
				"margin-top": 0,
				"text-align": "center",
				padding: "0 10px",
				"line-height": "1.4",
				"text-wrap": "balance",
			}}
		>
			{props.children}
		</p>
	);
}
