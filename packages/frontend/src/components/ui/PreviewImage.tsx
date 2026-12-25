export function PreviewImage(props: {
	src: string;
	alt?: string;
	onError?: () => void;
}) {
	return (
		<img
			src={props.src}
			alt={props.alt || "Image preview"}
			onError={() => props.onError?.()}
			style={{
				margin: 0,
				width: "100px",
				height: "100px",
				"object-fit": "cover",
				"border-radius": "4px",
				"max-width": "100%",
			}}
			loading="lazy"
		/>
	);
}
