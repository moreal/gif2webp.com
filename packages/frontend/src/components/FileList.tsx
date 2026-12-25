import { For } from "solid-js";
import type { LoadedFile } from "../utils/fileUtils";
import { ImagePreview } from "./ImagePreview";
import { FileListContainer } from "./ui/FileListContainer";

interface FileListProps {
	files: LoadedFile[];
	onDelete: (index: number) => void;
}

export function FileList(props: FileListProps) {
	return (
		<FileListContainer>
			<For each={props.files}>
				{(file, index) => (
					<ImagePreview file={file} onDelete={() => props.onDelete(index())} />
				)}
			</For>
		</FileListContainer>
	);
}
