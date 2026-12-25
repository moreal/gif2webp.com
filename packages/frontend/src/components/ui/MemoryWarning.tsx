import { Show } from "solid-js";
import { useLanguage } from "../../hooks/useLanguage";
import { config } from "../../config/conversion";
import { WarningText } from "./WarningText";

export function MemoryWarning(props: { fileSize: number }) {
	const { t } = useLanguage();
	const sizeMB = () => Math.round(props.fileSize / 1024 / 1024);

	return (
		<Show when={props.fileSize > config.MAX_SAFE_FILE_SIZE}>
			<WarningText>
				{t("conversion.memoryWarning", { size: sizeMB() })}
			</WarningText>
		</Show>
	);
}
