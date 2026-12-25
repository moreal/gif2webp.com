import type { ParentProps } from "solid-js";

export function InstructionText(props: ParentProps) {
	return (
		<p style={{ "font-size": "clamp(16px, 5vw, 20px)" }}>{props.children}</p>
	);
}
