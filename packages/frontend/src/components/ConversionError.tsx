import { useLanguage } from "../hooks/useLanguage";
import { ConversionButton } from "./ui/ConversionButton";
import { ConversionErrorContainer } from "./ui/ConversionErrorContainer";
import { ErrorText } from "./ui/ErrorText";

export interface ConversionErrorProps {
	error: string | null;
	onRetry: () => void;
}

export function ConversionError(props: ConversionErrorProps) {
	const { t } = useLanguage();

	return (
		<ConversionErrorContainer>
			<ErrorText>{props.error || t("conversion.error")}</ErrorText>
			<ConversionButton onClick={() => props.onRetry()}>
				{t("conversion.retry")}
			</ConversionButton>
		</ConversionErrorContainer>
	);
}
