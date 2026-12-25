import type { JSX } from "@solidjs/web";
import type { ParentProps } from "solid-js";

interface ConversionButtonProps extends ParentProps {
	disabled?: boolean;
	onClick: JSX.EventHandler<HTMLButtonElement, MouseEvent>;
}

export function ConversionButton(props: ConversionButtonProps) {
	return (
		<button
			type="button"
			disabled={props.disabled}
			onClick={(event) => props.onClick(event)}
			aria-busy={props.disabled ? "true" : undefined}
			class={{ "conversion-button": !props.disabled }}
			style={{
				padding: "12px 16px",
				"border-radius": "4px",
				border: "1px solid var(--text-primary)",
				"background-color": "transparent",
				color: "var(--text-primary)",
				cursor: props.disabled ? "not-allowed" : "pointer",
				opacity: props.disabled ? 0.5 : 1,
				"font-size": "16px",
				"font-weight": "500",
				"min-width": "120px",
				"touch-action": "manipulation",
			}}
		>
			{props.children}
		</button>
	);
}
