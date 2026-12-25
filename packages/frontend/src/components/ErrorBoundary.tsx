import { Errored, type ParentProps } from "solid-js";
import { useLanguage } from "../hooks/useLanguage";
import { ErrorText } from "./ui/ErrorText";

export function ErrorBoundary(props: ParentProps) {
	const { t } = useLanguage();

	return (
		<Errored
			fallback={(error) => {
				console.error("Error caught by boundary:", error());
				return (
					<div style={{ padding: "20px", "text-align": "center" }}>
						<ErrorText>{t("errors.general")}</ErrorText>
						<button
							onClick={() => window.location.reload()}
							style={{
								"margin-top": "10px",
								padding: "8px 16px",
								"border-radius": "4px",
								"background-color": "transparent",
								border: "1px solid white",
								color: "white",
								cursor: "pointer",
							}}
						>
							{t("errors.refresh")}
						</button>
					</div>
				);
			}}
		>
			{props.children}
		</Errored>
	);
}
