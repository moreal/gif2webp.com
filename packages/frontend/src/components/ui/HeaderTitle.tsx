import type { ParentProps } from "solid-js";

export function HeaderTitle(props: ParentProps) {
	return (
		<h1
			style={{
				"font-weight": 300,
				"font-size": "clamp(28px, 7vw, 48px)",
				"margin-top": "1em",
				"margin-bottom": 0,
				"text-underline-offset": "6px",
				"text-align": "center",
				"line-height": "1.2",
				"text-wrap": "balance",
			}}
		>
			{props.children}
		</h1>
	);
}
