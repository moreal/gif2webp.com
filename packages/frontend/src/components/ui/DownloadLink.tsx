import type { ParentProps } from "solid-js";

export function DownloadLink(
	props: ParentProps<{ href: string; download: string }>,
) {
	return (
		<a
			href={props.href}
			download={props.download}
			style={{
				"text-decoration": "none",
				color: "inherit",
				display: "inline-block",
				padding: "5px",
			}}
		>
			{props.children}
		</a>
	);
}
