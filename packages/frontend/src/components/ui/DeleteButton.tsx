export function DeleteButton(props: { onClick: () => void }) {
	return (
		<button
			type="button"
			onClick={() => props.onClick()}
			aria-label="Delete image"
			class="delete-button"
			style={{
				position: "absolute",
				top: "-6px",
				right: "-6px",
				display: "flex",
				"align-items": "center",
				"justify-content": "center",
				height: "36px",
				width: "36px",
				"border-radius": "50%",
				border: "black solid 2px",
				"background-color": "white",
				cursor: "pointer",
				color: "black",
				"font-weight": "bold",
				padding: 0,
				"font-size": "14px",
				"touch-action": "manipulation",
			}}
		>
			X
		</button>
	);
}
