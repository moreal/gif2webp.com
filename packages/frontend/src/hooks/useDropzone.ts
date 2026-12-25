import type { ComponentProps } from "@solidjs/web";
import { fromEvent } from "file-selector";
import { createSignal, onSettled } from "solid-js";

interface DropzoneOptions {
	/** The accepted file type, such as `image/gif` and `.gif`. */
	accept: { mimeType: string; extension: string };
	maxSize: number;
	onDrop: (acceptedFiles: File[], rejectedFiles: File[]) => void;
}

interface FilePickerWindow {
	showOpenFilePicker?: (options: {
		multiple: boolean;
		types: { description: string; accept: Record<string, string[]> }[];
	}) => Promise<unknown[]>;
}

const hasFiles = (event: DragEvent) =>
	event.dataTransfer?.types.includes("Files") ?? false;

/**
 * Lets an element take files that are dropped on it or picked from the file
 * dialog, which a click, Enter or Space opens. Spread `rootProps` on the
 * element and `inputProps` on an `<input>` inside it.
 */
export function useDropzone(options: DropzoneOptions) {
	const [isDragActive, setIsDragActive] = createSignal(false);
	const [isFocused, setIsFocused] = createSignal(false);
	let root: HTMLElement | undefined;
	let input: HTMLInputElement | undefined;
	// A drag enters a child before it leaves its parent, so the drag is over
	// only once every entered element has been left.
	let dragTargets: EventTarget[] = [];
	let isPickerBlocked = false;

	const isAccepted = (file: File) =>
		file.size <= options.maxSize &&
		(file.type.toLowerCase() === options.accept.mimeType ||
			file.name.toLowerCase().endsWith(options.accept.extension));

	// `source` is a drop or change event, or handles from the file picker.
	const takeFiles = async (source: Event | unknown[]) => {
		const files = (await fromEvent(source)) as File[];
		options.onDrop(
			files.filter(isAccepted),
			files.filter((file) => !isAccepted(file)),
		);
	};

	const openInput = () => {
		if (!input) return;
		// Without this, picking the same file again fires no change event.
		input.value = "";
		input.click();
	};

	const openFileDialog = async () => {
		const { showOpenFilePicker } = window as FilePickerWindow;
		if (!showOpenFilePicker || isPickerBlocked) {
			openInput();
			return;
		}

		const { mimeType, extension } = options.accept;
		try {
			const handles = await showOpenFilePicker({
				multiple: true,
				types: [{ description: "Files", accept: { [mimeType]: [extension] } }],
			});
			await takeFiles(handles);
		} catch (error) {
			const name = error instanceof DOMException ? error.name : "";
			if (name === "AbortError") return; // the user closed the dialog
			if (name === "SecurityError") {
				// Cross-origin frames may not use the picker.
				isPickerBlocked = true;
				openInput();
				return;
			}
			console.error(error);
		}
	};

	// Keeps the browser from leaving the page for a file dropped off target.
	onSettled(() => {
		const preventDefault = (event: DragEvent) => event.preventDefault();
		document.addEventListener("dragover", preventDefault);
		document.addEventListener("drop", preventDefault);
		return () => {
			document.removeEventListener("dragover", preventDefault);
			document.removeEventListener("drop", preventDefault);
		};
	});

	const rootProps: ComponentProps<"div"> = {
		ref: (element) => {
			root = element;
		},
		role: "presentation",
		tabindex: 0,
		onClick: () => void openFileDialog(),
		onKeyDown: (event) => {
			if (event.target !== root) return;
			if (event.key === "Enter" || event.key === " ") {
				event.preventDefault();
				void openFileDialog();
			}
		},
		onFocus: () => setIsFocused(true),
		onBlur: () => setIsFocused(false),
		onDragEnter: (event) => {
			event.preventDefault();
			dragTargets.push(event.target);
			if (hasFiles(event)) setIsDragActive(true);
		},
		onDragOver: (event) => {
			event.preventDefault();
			if (event.dataTransfer && hasFiles(event)) {
				event.dataTransfer.dropEffect = "copy";
			}
		},
		onDragLeave: (event) => {
			event.preventDefault();
			// Drops one occurrence only: Firefox may enter an element twice. Also
			// drops elements that were removed during the drag.
			const left = dragTargets.indexOf(event.target);
			dragTargets = dragTargets.filter(
				(target, index) => index !== left && root?.contains(target as Node),
			);
			if (dragTargets.length === 0) setIsDragActive(false);
		},
		onDrop: (event) => {
			event.preventDefault();
			dragTargets = [];
			setIsDragActive(false);
			if (hasFiles(event)) takeFiles(event).catch(console.error);
		},
	};

	const inputProps: ComponentProps<"input"> = {
		ref: (element) => {
			input = element;
		},
		type: "file",
		accept: `${options.accept.mimeType},${options.accept.extension}`,
		multiple: true,
		tabindex: -1,
		// Hides the input but keeps it usable by assistive technology.
		style: {
			border: 0,
			clip: "rect(0, 0, 0, 0)",
			"clip-path": "inset(50%)",
			height: "1px",
			margin: "0 -1px -1px 0",
			overflow: "hidden",
			padding: 0,
			position: "absolute",
			width: "1px",
			"white-space": "nowrap",
		},
		// openInput() clicks the input, which must not open the dialog again.
		onClick: (event) => event.stopPropagation(),
		onChange: (event) => {
			takeFiles(event).catch(console.error);
		},
	};

	return { rootProps, inputProps, isDragActive, isFocused };
}
