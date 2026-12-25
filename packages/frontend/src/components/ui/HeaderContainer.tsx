import type { ParentProps } from "solid-js";

export function HeaderContainer(props: ParentProps) {
	return (
		<header
			style={{
				padding: "0.5rem 10px",
				width: "100%",
				"box-sizing": "border-box",
				display: "flex",
				"flex-direction": "column",
				"align-items": "center",
				"justify-content": "center",
				gap: "clamp(20px, 2vw, 8px)",
			}}
		>
			{props.children}
		</header>
	);
}
