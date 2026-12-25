import { createMemo, createSignal } from "solid-js";
import { DropzoneContainer } from "./ui/DropzoneContainer";
import { DropzoneText } from "./ui/DropzoneText";
import type { DropzoneTextVariant } from "./ui/DropzoneText";
import { readFileAsArrayBuffer, type LoadedFile } from "../utils/fileUtils";
import { useDropzone } from "../hooks/useDropzone";
import { useLanguage } from "../hooks/useLanguage";
import { config } from "../config/conversion";

export type { LoadedFile };

export interface DropzoneProps {
	onUpload: (files: LoadedFile[]) => Promise<void>;
}

export function Dropzone(props: DropzoneProps) {
	const [isLoading, setIsLoading] = createSignal(false);
	const [error, setError] = createSignal<string | null>(null);
	const { t } = useLanguage();

	const onDrop = async (acceptedFiles: File[], rejectedFiles: File[]) => {
		setError(null);

		if (rejectedFiles.length > 0) {
			const sizeError = rejectedFiles.some(
				(file) => file.size > config.MAX_FILE_SIZE,
			);
			setError(
				sizeError
					? t("dropzone.fileSizeError", {
							maxSize: config.MAX_FILE_SIZE / 1024 / 1024,
						})
					: t("dropzone.fileTypeError"),
			);
			return;
		}

		try {
			setIsLoading(true);
			const results = await Promise.all(
				acceptedFiles.map((file) =>
					readFileAsArrayBuffer(file).catch(() => {
						throw new Error(t("dropzone.readError"));
					}),
				),
			);
			await props.onUpload(results);
		} catch (err) {
			setError(
				err instanceof Error ? err.message : t("dropzone.processingError"),
			);
		} finally {
			setIsLoading(false);
		}
	};

	const { rootProps, inputProps, isDragActive, isFocused } = useDropzone({
		accept: { mimeType: "image/gif", extension: ".gif" },
		maxSize: config.MAX_FILE_SIZE,
		onDrop,
	});

	const text = createMemo<{
		message: string;
		variant: DropzoneTextVariant;
	}>(() => {
		const errorMessage = error();
		if (isLoading())
			return { message: t("dropzone.processing"), variant: "loading" };
		if (errorMessage) return { message: errorMessage, variant: "error" };
		if (isDragActive())
			return { message: t("dropzone.dragActive"), variant: "default" };
		return { message: t("dropzone.default"), variant: "default" };
	});

	return (
		<DropzoneContainer
			{...rootProps}
			isDragActive={isDragActive()}
			isFocused={isFocused()}
		>
			<input {...inputProps} />
			<DropzoneText variant={text().variant}>{text().message}</DropzoneText>
		</DropzoneContainer>
	);
}
