import { createMemo, createSignal, onCleanup, Show } from "solid-js";
import { Converter } from "./Converter";
import type { LoadedFile } from "../utils/fileUtils";
import { PreviewContainer } from "./ui/PreviewContainer";
import { DeleteButton } from "./ui/DeleteButton";
import { PreviewImage } from "./ui/PreviewImage";
import { FileName } from "./ui/FileName";
import { ErrorText } from "./ui/ErrorText";

const IMAGE_PREVIEW_ERROR = "Failed to load image preview";
const MAX_FILENAME_DISPLAY_LENGTH = 16;
const FILENAME_TRUNCATE_LENGTH = 13;

interface ImagePreviewProps {
	file: LoadedFile;
	onDelete: () => void;
}

export function ImagePreview(props: ImagePreviewProps) {
	const [hasError, setHasError] = createSignal(false);

	const blobUrl = createMemo(() => {
		const { file, data } = props.file;
		const url = URL.createObjectURL(new Blob([data], { type: file.type }));
		onCleanup(() => URL.revokeObjectURL(url));
		return url;
	});

	const filename = () => {
		const { name } = props.file.file;
		return name.length > MAX_FILENAME_DISPLAY_LENGTH
			? `${name.substring(0, FILENAME_TRUNCATE_LENGTH)}...`
			: name;
	};

	return (
		<PreviewContainer>
			<DeleteButton onClick={() => props.onDelete()} />
			<Show
				when={!hasError()}
				fallback={<ErrorText>{IMAGE_PREVIEW_ERROR}</ErrorText>}
			>
				<PreviewImage
					src={blobUrl()}
					onError={() => setHasError(true)}
					alt={filename()}
				/>
			</Show>
			<FileName>{filename()}</FileName>
			<Converter file={props.file} />
		</PreviewContainer>
	);
}
