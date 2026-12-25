import { createMemo, Match, Switch } from "solid-js";
import type { LoadedFile } from "../utils/fileUtils";
import { replaceExtension } from "../utils/fileUtils";
import { downloadWebP } from "../utils/downloadUtils";
import { ConverterContainer } from "./ui/ConverterContainer";
import { ConversionControls } from "./ConversionControls";
import { CompletedConversion } from "./CompletedConversion";
import { ConversionError } from "./ConversionError";
import { useImageConversion } from "../hooks/useImageConversion";

interface ConverterProps {
	file: LoadedFile;
	onDownload?: (data: Uint8Array, filename: string) => void;
}

export function Converter(props: ConverterProps) {
	const fileData = createMemo(() => new Uint8Array(props.file.data));
	const { state, retry, startConversion } = useImageConversion(fileData);

	const handleDownload = () => {
		const { convertedData } = state();
		if (!convertedData) return;

		const filename = replaceExtension(props.file.file.name, ".webp");
		(props.onDownload ?? downloadWebP)(convertedData, filename);
	};

	return (
		<ConverterContainer>
			<Switch
				fallback={
					<ConversionControls
						status={state().status}
						fileSize={props.file.size}
						onConvert={startConversion}
					/>
				}
			>
				<Match when={state().status === "converted"}>
					<CompletedConversion
						originalSize={props.file.size}
						convertedSize={state().convertedSize}
						onDownload={handleDownload}
					/>
				</Match>
				<Match when={state().status === "error"}>
					<ConversionError error={state().error} onRetry={retry} />
				</Match>
			</Switch>
		</ConverterContainer>
	);
}
