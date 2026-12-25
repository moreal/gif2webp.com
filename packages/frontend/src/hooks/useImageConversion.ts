import { type Accessor, createSignal, onSettled } from "solid-js";

export type ConversionStatus = "idle" | "converting" | "converted" | "error";

export interface ConversionState {
	status: ConversionStatus;
	error: string | null;
	convertedData: Uint8Array | null;
	convertedSize: number;
	progress: string;
}

/** Converts the file as soon as the component using this hook is ready. */
export function useImageConversion(fileData: Accessor<Uint8Array>) {
	const [state, setState] = createSignal<ConversionState>({
		status: "idle",
		error: null,
		convertedData: null,
		convertedSize: 0,
		progress: "",
	});

	const update = (changes: Partial<ConversionState>) =>
		setState((prev) => ({ ...prev, ...changes }));

	let worker: Worker | undefined;

	const startConversion = () => {
		if (!worker) return;

		update({ status: "converting", error: null, progress: "Converting..." });
		worker.postMessage(fileData());
	};

	const retry = () => {
		update({ convertedData: null, convertedSize: 0 });
		startConversion();
	};

	onSettled(() => {
		worker = new Worker(
			new URL("../workers/conversion.worker.ts", import.meta.url),
			{ type: "module" },
		);
		worker.onmessage = (event) => {
			const { type, data, error } = event.data;

			if (type === "success") {
				update({
					progress: "Conversion complete",
					convertedData: data,
					convertedSize: data.byteLength,
					status: "converted",
				});
			} else if (type === "error") {
				update({ error, status: "error" });
			} else if (type === "progress") {
				update({ progress: data });
			}
		};
		worker.onerror = (error) => {
			console.error("[Conversion] Worker error:", error);
			update({ error: "Worker failed to load", status: "error" });
		};
		startConversion();

		return () => {
			worker?.terminate();
			worker = undefined;
		};
	});

	return { state, retry, startConversion };
}
