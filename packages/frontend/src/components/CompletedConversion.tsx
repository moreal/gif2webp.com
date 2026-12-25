import { useLanguage } from "../hooks/useLanguage";
import { ConversionButton } from "./ui/ConversionButton";
import { ProgressIndicator } from "./ProgressIndicator";

export interface CompletedConversionProps {
	originalSize: number;
	convertedSize: number;
	onDownload: () => void;
}

export function CompletedConversion(props: CompletedConversionProps) {
	const { t } = useLanguage();

	return (
		<>
			<ProgressIndicator
				phase={t("conversion.complete")}
				originalSize={props.originalSize}
				convertedSize={props.convertedSize}
				isComplete={true}
			/>
			<ConversionButton onClick={() => props.onDownload()}>
				{t("conversion.download")}
			</ConversionButton>
		</>
	);
}
