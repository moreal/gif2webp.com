import { Show } from "solid-js";
import type { ConversionStatus } from "../hooks/useImageConversion";
import { useLanguage } from "../hooks/useLanguage";
import { ConversionButton } from "./ui/ConversionButton";
import { OptionsContainer } from "./ui/OptionsContainer";
import { MemoryWarning } from "./ui/MemoryWarning";
import { ProgressIndicator } from "./ProgressIndicator";

export interface ConversionControlsProps {
	status: ConversionStatus;
	fileSize: number;
	onConvert: () => void;
}

export function ConversionControls(props: ConversionControlsProps) {
	const { t } = useLanguage();

	return (
		<>
			<MemoryWarning fileSize={props.fileSize} />
			<OptionsContainer>
				<Show
					when={props.status === "converting"}
					fallback={
						<ConversionButton onClick={() => props.onConvert()}>
							{t("conversion.button")}
						</ConversionButton>
					}
				>
					<ProgressIndicator
						phase={t("conversion.converting")}
						fileSize={props.fileSize}
						isComplete={false}
					/>
				</Show>
			</OptionsContainer>
		</>
	);
}
