import type { ParentProps } from "solid-js";

export function EmphasisText(props: ParentProps) {
	return (
		<ins style={{ "font-weight": 600 }}>
			<b>{props.children}</b>
		</ins>
	);
}
