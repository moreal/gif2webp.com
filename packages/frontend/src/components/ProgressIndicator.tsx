import { Show } from "solid-js";
import { formatFileSize } from "../utils/fileUtils";
import { useLanguage } from "../hooks/useLanguage";

interface ProgressIndicatorProps {
	phase: string;
	fileSize?: number;
	originalSize?: number;
	convertedSize?: number;
	isComplete?: boolean;
}

export function ProgressIndicator(props: ProgressIndicatorProps) {
	const { t } = useLanguage();

	const sizeDisplay = () => {
		const { originalSize, convertedSize } = props;

		if (originalSize !== undefined && convertedSize !== undefined) {
			// Show size comparison with reduction percentage
			return t("conversion.sizeComparison", {
				original: formatFileSize(originalSize),
				converted: formatFileSize(convertedSize),
				percentage: Math.round(
					((originalSize - convertedSize) / originalSize) * 100,
				),
			});
		}
		// Fallback to single file size display
		return t("conversion.fileSize", {
			size: formatFileSize(props.fileSize ?? 0),
		});
	};

	return (
		<div
			style={{
				display: "flex",
				"flex-direction": "column",
				"align-items": "center",
				gap: "8px",
				margin: "12px 0",
				width: "100%",
				padding: "0 5px",
				"box-sizing": "border-box",
			}}
		>
			<div
				style={{
					display: "flex",
					"align-items": "center",
					"justify-content": "center",
					gap: "8px",
					"flex-wrap": "wrap",
				}}
			>
				<Show
					when={props.isComplete}
					fallback={
						<div
							style={{
								width: "16px",
								height: "16px",
								border: "2px solid currentColor",
								"border-radius": "50%",
								"border-right-color": "transparent",
								animation: "spin 1s linear infinite",
							}}
						/>
					}
				>
					<span
						style={{
							display: "inline-block",
							animation:
								"pop var(--animation-duration-normal) var(--ease-out-quart)",
						}}
					>
						✓
					</span>
				</Show>
				<span
					style={{
						"font-size": "14px",
						"text-align": "center",
					}}
				>
					{props.phase}
				</span>
			</div>
			<span
				style={{
					"font-size": "12px",
					opacity: 0.7,
					"text-align": "center",
					"font-variant-numeric": "tabular-nums",
				}}
			>
				{sizeDisplay()}
			</span>
		</div>
	);
}
